// Webpack loader: swaps Tailwind class lists in components for their generated names.
const { transform } = require("./index");

module.exports = function classMangleLoader(source) {
	return transform(source, this.resourcePath).code;
};
