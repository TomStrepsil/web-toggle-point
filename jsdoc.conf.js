module.exports = {
  plugins: [
    require.resolve("./docs/typescriptJsdocPlugin.js"),
    "jsdoc-tsimport-plugin"
  ],
  source: {
    includePattern: "\\.(js|jsx|ts|tsx)$"
  },
  opts: {
    encoding: "utf8",
    destination: "docs/html",
    recurse: true,
    verbose: true,
    readme: "./docs/README.md"
  },
  templates: {
    default: {
      outputSourceFiles: false
    }
  }
};
