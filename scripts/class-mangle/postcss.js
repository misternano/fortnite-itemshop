// PostCSS plugin: replaces the `@mangled-classes;` marker with one `@apply` rule per generated class.
// Runs as `Once` so it finishes before Tailwind processes `@apply`.
const { isEnabled, collect } = require("./index");

const plugin = () => ({
	postcssPlugin: "class-mangle",
	Once(root, { Rule, AtRule }) {
		root.walkAtRules("mangled-classes", (marker) => {
			if (!isEnabled()) {
				marker.remove();
				return;
			}
			const rules = Array.from(collect(), ([name, classes]) =>
				new Rule({ selector: `.${name}` }).append(new AtRule({ name: "apply", params: classes.join(" ") })));
			marker.replaceWith(rules);
		});
	}
});
plugin.postcss = true;

module.exports = plugin;
