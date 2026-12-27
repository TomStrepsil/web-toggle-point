import type { MarkdownRenderer } from "vitepress";

const mermaidDiagrams = (md: MarkdownRenderer) => {
  const fence = md.renderer.rules.fence!;
  md.renderer.rules.fence = (tokens, index, ...rest) => {
    const { info, content } = tokens[index];
    return info.trim() === "mermaid"
      ? `<MermaidDiagram code="${encodeURIComponent(content)}" />`
      : fence(tokens, index, ...rest);
  };
};

export default mermaidDiagrams;
