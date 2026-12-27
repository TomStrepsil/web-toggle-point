const createVariantPathMap = (
  content: string
) => `const variantPathMap = new Map([
${content}
]);`;

export default createVariantPathMap;
