export default {
  name: "keep-external-comments",
  transform(_, id) {
    if (id.endsWith("external.ts")) {
      return { moduleSideEffects: "no-treeshake" };
    }
  }
};
