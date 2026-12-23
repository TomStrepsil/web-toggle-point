const { transformSync } = require("@babel/core");

exports.handlers = {
  beforeParse: (event) => {
    if (/\.tsx?$/.test(event.filename)) {
      event.source = transformSync(event.source, {
        filename: event.filename,
        babelrc: false,
        configFile: false,
        retainLines: true,
        presets: [["@babel/preset-typescript", { onlyRemoveTypeImports: true }]]
      }).code;
    }
  }
};
