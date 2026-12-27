import { existsSync, statSync } from "node:fs";
import { join, posix, relative, sep } from "node:path";
import type { MarkdownEnv, MarkdownRenderer } from "vitepress";
import { getPage } from "./pages.mts";

const isRelative = (href: string) => !/^([a-z]+:|\/|#)/i.test(href);

const repositoryLinks = (
  md: MarkdownRenderer,
  {
    root,
    siteUrl,
    repositoryUrl
  }: { root: string; siteUrl: string; repositoryUrl: string }
) => {
  const resolveLink = (href: string, source: string) => {
    if (href.startsWith(siteUrl)) {
      return href.replace(siteUrl, "/");
    }
    if (!isRelative(href)) {
      return href;
    }

    const [path, hash] = href.split("#");
    const target = posix.join(posix.dirname(source), decodeURI(path));
    const suffix = hash ? `#${hash}` : "";
    const page = getPage(target);
    if (page) {
      return `/${page}${suffix}`;
    }
    if (!existsSync(join(root, target))) {
      throw new Error(`${source} links to "${href}", which does not exist`);
    }
    const type = statSync(join(root, target)).isDirectory() ? "tree" : "blob";
    return `${repositoryUrl}/${type}/main/${target}${suffix}`;
  };

  md.core.ruler.push("repository-links", ({ tokens, env }) => {
    const { path, realPath = path } = env as Partial<MarkdownEnv>;
    if (!realPath) {
      return;
    }
    const source = relative(root, realPath).replaceAll(sep, posix.sep);
    for (const link of tokens
      .flatMap(({ children }) => children ?? [])
      .filter(({ type }) => type === "link_open")) {
      link.attrSet("href", resolveLink(link.attrGet("href")!, source));
    }
  });
};

export default repositoryLinks;
