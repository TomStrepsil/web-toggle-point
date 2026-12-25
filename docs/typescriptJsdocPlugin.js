const {
  JsxEmit,
  ModuleKind,
  ScriptTarget,
  transpileModule
} = require("typescript");

exports.handlers = {
  beforeParse: (event) => {
    if (/\.tsx?$/.test(event.filename)) {
      event.source = transpileModule(event.source, {
        fileName: event.filename,
        compilerOptions: {
          jsx: JsxEmit.Preserve,
          module: ModuleKind.ESNext,
          target: ScriptTarget.ESNext,
          verbatimModuleSyntax: true
        }
      }).outputText;
    }
  }
};
