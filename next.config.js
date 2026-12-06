const path = require("path");
const classMangle = require("./scripts/class-mangle");

/** @type {import("next").NextConfig} */
module.exports = {
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "image.fnbr.co",
				pathname: "**"
			}
		]
	},
	webpack(config, { dev }) {
		if (!dev && classMangle.isEnabled()) {
			config.module.rules.push({
				test: /\.(tsx|jsx)$/,
				include: classMangle.SRC,
				enforce: "pre",
				use: [{ loader: path.resolve(__dirname, "scripts/class-mangle/loader.js") }]
			});
		}
		return config;
	}
};
