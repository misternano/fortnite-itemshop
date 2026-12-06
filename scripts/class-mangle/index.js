/*
 * Build-time class name mangling.
 *
 * Every static Tailwind class list in a `className` (or in a module-level `*Class`
 * constant) is replaced with a single generated class named after the component it
 * lives in, e.g. `p-1 rounded-xl hover:outline` in ItemCard -> `itemCard_hc62`.
 * The matching CSS is generated with `@apply` by ./postcss.js.
 *
 * Classes Tailwind doesn't know (custom CSS such as `bg-common`, dynamic values)
 * and classes that other selectors depend on (`group`, `peer`, anything written in
 * src/**.css) are left untouched.
 *
 * Only runs for production builds; `next dev` uses plain Tailwind classes.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const ts = require("typescript");

const ROOT = path.resolve(__dirname, "../..");
const SRC = path.join(ROOT, "src");
const HASH_LENGTH = 4;

const isEnabled = () =>
	process.env.NODE_ENV === "production" && process.env.MANGLE_CLASSES !== "false";

const walk = (dir, test) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
	const full = path.join(dir, entry.name);
	if (entry.isDirectory()) return walk(full, test);
	return test(full) ? [full] : [];
});

const sourceFiles = () => walk(SRC, (f) => /\.(tsx|jsx)$/.test(f));

// Classes used as selectors in hand-written CSS must keep their names.
let reserved;
const reservedClasses = () => {
	if (reserved) return reserved;
	reserved = new Set(["group", "peer"]);
	walk(SRC, (f) => f.endsWith(".css")).forEach((file) => {
		const css = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\([^)]*\)/g, "");
		for (const match of css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) reserved.add(match[1]);
	});
	return reserved;
};

let tailwindContext;
const isTailwindClass = (cls) => {
	if (!tailwindContext) {
		const resolveConfig = require("tailwindcss/resolveConfig");
		const { createContext } = require("tailwindcss/lib/lib/setupContextUtils");
		tailwindContext = createContext(resolveConfig(require(path.join(ROOT, "tailwind.config.js"))));
	}
	return tailwindContext.getClassOrder([cls])[0][1] !== null;
};

const shouldMangle = (cls) =>
	!cls.startsWith("group/") && !cls.startsWith("peer/") && !reservedClasses().has(cls) && isTailwindClass(cls);

const camel = (name) => name.charAt(0).toLowerCase() + name.slice(1).replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""));

const mangledName = (scope, classes) => {
	const key = [...new Set(classes)].sort().join(" ");
	const hash = BigInt(`0x${crypto.createHash("sha1").update(`${scope}|${key}`).digest("hex").slice(0, 12)}`)
		.toString(36).slice(-HASH_LENGTH).padStart(HASH_LENGTH, "0");
	return `${scope}_${hash}`;
};

// Name of the component (or file, for module-level constants) a node belongs to.
const scopeName = (node, fileName) => {
	for (let n = node.parent; n; n = n.parent) {
		if ((ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n)) && n.name && /^[A-Z]/.test(n.name.text)) return camel(n.name.text);
		if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && /^[A-Z]/.test(n.name.text)
			&& n.initializer && (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))) return camel(n.name.text);
	}
	const base = path.basename(fileName).replace(/\.\w+$/, "");
	return camel(["page", "layout", "index"].includes(base) ? `${path.basename(path.dirname(fileName))}-${base}` : base);
};

const isComparisonOperand = (node) => {
	const p = node.parent;
	if (ts.isBinaryExpression(p)) {
		const op = p.operatorToken.kind;
		return [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken,
			ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.InKeyword].includes(op);
	}
	return ts.isElementAccessExpression(p) || ts.isCaseClause(p) || ts.isCallExpression(p) || ts.isPropertyAccessExpression(p);
};

/*
 * Rewrites one run of class text. `openStart` / `openEnd` mark edges that touch a
 * template interpolation without whitespace (a partial class), which stay as-is.
 */
const rewriteClassText = (text, scope, openStart, openEnd, found) => {
	const parts = text.split(/(\s+)/);
	const tokens = parts.map((p, i) => ({ p, i })).filter(({ p }) => p && !/^\s+$/.test(p));
	if (!tokens.length) return text;
	const locked = new Set();
	if (openStart && tokens[0].i === 0) locked.add(tokens[0].i);
	if (openEnd && tokens[tokens.length - 1].i === parts.length - 1) locked.add(tokens[tokens.length - 1].i);

	const mangle = tokens.filter(({ p, i }) => !locked.has(i) && shouldMangle(p));
	if (!mangle.length) return text;
	const name = mangledName(scope, mangle.map(({ p }) => p));
	found.set(name, mangle.map(({ p }) => p));

	const drop = new Set(mangle.map(({ i }) => i));
	const kept = parts.filter((p, i) => !drop.has(i) && !/^\s+$/.test(p) && p);
	const leading = /^\s/.test(text) ? text.match(/^\s+/)[0] : "";
	const trailing = /\s$/.test(text) ? text.match(/\s+$/)[0] : "";
	// Keep locked edge tokens glued to their interpolation.
	const first = locked.has(tokens[0].i) ? `${tokens[0].p} ` : "";
	const last = locked.has(tokens[tokens.length - 1].i) && tokens.length > 1 ? ` ${tokens[tokens.length - 1].p}` : "";
	const middle = [name, ...kept.filter((p) => !(first && p === tokens[0].p) && !(last && p === tokens[tokens.length - 1].p))].join(" ");
	return `${leading}${first}${middle}${last}${trailing}`;
};

/**
 * Transforms a source file. Returns the new code and the generated classes.
 * @param {string} code source text
 * @param {string} fileName absolute path, used for scope names
 * @returns {{ code: string, classes: Map<string, string[]> }} result
 */
const transform = (code, fileName) => {
	const found = new Map();
	const source = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
	const edits = [];

	const rewriteLiterals = (root, scope) => {
		const visit = (node) => {
			if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && !isComparisonOperand(node)) {
				const quote = code[node.getStart()];
				const next = rewriteClassText(node.text, scope, false, false, found);
				if (next !== node.text) edits.push([node.getStart(), node.getEnd(), `${quote}${next}${quote}`]);
				return;
			}
			if (ts.isTemplateExpression(node)) {
				const spans = [node.head, ...node.templateSpans.map((s) => s.literal)];
				spans.forEach((span, i) => {
					const start = span.getStart() + 1; // skip ` or }
					const end = span.getEnd() - (i === spans.length - 1 ? 1 : 2); // skip ` or ${
					const raw = code.slice(start, end);
					const next = rewriteClassText(raw, scope, i > 0, i < spans.length - 1, found);
					if (next !== raw) edits.push([start, end, next]);
				});
				node.templateSpans.forEach((s) => visit(s.expression));
				return;
			}
			ts.forEachChild(node, visit);
		};
		visit(root);
	};

	const visit = (node) => {
		if (ts.isJsxAttribute(node) && node.name.getText() === "className" && node.initializer) {
			rewriteLiterals(node.initializer, scopeName(node, fileName));
			return;
		}
		if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && /Class(Name)?$/.test(node.name.text) && node.initializer) {
			rewriteLiterals(node.initializer, scopeName(node, fileName));
			return;
		}
		ts.forEachChild(node, visit);
	};
	visit(source);

	let out = code;
	edits.sort((a, b) => b[0] - a[0]).forEach(([start, end, text]) => {
		out = out.slice(0, start) + text + out.slice(end);
	});
	return { code: out, classes: found };
};

/**
 * Collects every generated class across the source tree.
 * @returns {Map<string, string[]>} class name -> Tailwind classes it applies
 */
const collect = () => {
	const all = new Map();
	sourceFiles().forEach((file) => {
		transform(fs.readFileSync(file, "utf8"), file).classes.forEach((classes, name) => {
			const prev = all.get(name);
			if (prev && [...prev].sort().join(" ") !== [...classes].sort().join(" ")) {
				throw new Error(`[class-mangle] Hash collision for "${name}" (${file}). Increase HASH_LENGTH in scripts/class-mangle/index.js.`);
			}
			all.set(name, classes);
		});
	});
	return all;
};

module.exports = { isEnabled, transform, collect, SRC };
