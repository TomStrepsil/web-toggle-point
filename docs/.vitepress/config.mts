import { resolve } from "node:path";
import { defineConfig } from "vitepress";
import modules from "../api/typedoc-sidebar.json" with { type: "json" };
import writeLegacyRedirects from "./legacyRedirects.mts";
import mermaidDiagrams from "./mermaidDiagrams.mts";
import { excludedPages, getPage } from "./pages.mts";
import repositoryLinks from "./repositoryLinks.mts";

const root = resolve(import.meta.dirname, "../..");
const base = "/web-toggle-point/";
const siteUrl = `https://tomstrepsil.github.io${base}`;
const repositoryUrl = "https://github.com/TomStrepsil/web-toggle-point";
const packages = ["features", "react-pointcuts", "ssr", "webpack"];

const slugify = (heading: string) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
    .replaceAll(" ", "-");

const apiModules = modules.map(({ text, link }) => {
  const [, name, ...path] = text.split("/");
  return {
    name,
    text: (path.at(-1) ?? name).replace(/(?<=[a-z])(?=[A-Z])/g, "<wbr>"),
    link: `/${getPage(link.slice(1))}`
  };
});

export default defineConfig({
  title: "Web Toggle Point",
  description: "Toggle or branch web application code, without conditionals",
  lang: "en-GB",
  base,
  srcDir: "..",
  srcExclude: excludedPages,
  cleanUrls: true,
  sitemap: { hostname: siteUrl },
  head: [["link", { rel: "icon", href: `${base}logo.svg` }]],
  rewrites: (source) => {
    const page = getPage(source);
    if (!page) {
      throw new Error(`${source} has no page in docs/.vitepress/pages.mts`);
    }
    return page;
  },
  markdown: {
    anchor: { slugify },
    config: (md) => {
      md.use(repositoryLinks, { root, siteUrl, repositoryUrl });
      md.use(mermaidDiagrams);
    }
  },
  transformPageData: ({ relativePath }) => {
    if (relativePath === "introduction.md") {
      return { title: "Introduction" };
    }
    if (relativePath.startsWith("api/")) {
      return { frontmatter: { editLink: false, outline: [2, 3] } };
    }
  },
  vite: { publicDir: resolve(root, "docs/public") },
  buildEnd: ({ outDir }) => writeLegacyRedirects({ outDir, siteUrl }),
  themeConfig: {
    logo: "/logo.svg",
    search: { provider: "local" },
    outline: [2, 3],
    socialLinks: [{ icon: "github", link: repositoryUrl }],
    editLink: {
      pattern: `${repositoryUrl}/edit/main/:path`,
      text: "Edit this page on GitHub"
    },
    nav: [
      {
        text: "Guide",
        link: "/introduction",
        activeMatch: "/(introduction|contributing|packages)"
      },
      { text: "Examples", link: "/examples/", activeMatch: "/examples/" },
      { text: "API", link: "/api/", activeMatch: "/api/" },
      {
        text: "Changelogs",
        items: packages.map((name) => ({
          text: name,
          link: `/packages/${name}/changelog`
        }))
      }
    ],
    sidebar: {
      "/": [
        {
          text: "Guide",
          items: [
            { text: "Introduction", link: "/introduction" },
            { text: "Contributing", link: "/contributing" }
          ]
        },
        {
          text: "Packages",
          items: packages.map((name) => ({
            text: name,
            link: `/packages/${name}/`
          }))
        },
        {
          text: "Examples",
          items: [
            { text: "Overview", link: "/examples/" },
            { text: "Serve", link: "/examples/serve/" },
            {
              text: "Next.js",
              link: "/examples/next/",
              items: [
                { text: "Experiments", link: "/examples/next/experiments" }
              ]
            },
            {
              text: "Express",
              link: "/examples/express/",
              items: [
                { text: "Animals", link: "/examples/express/animals" },
                { text: "Config", link: "/examples/express/config" },
                {
                  text: "Parallel folder convention",
                  link: "/examples/express/parallel-folder-convention"
                }
              ]
            }
          ]
        }
      ],
      "/api/": packages.map((name) => {
        const items = apiModules.filter((module) => module.name === name);
        return items.length === 1 ? items[0] : { text: name, items };
      })
    }
  }
});
