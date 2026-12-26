const pages: [source: RegExp, page: string][] = [
  [/^docs\/index\.md$/, "index.md"],
  [/^docs\/README\.md$/, "introduction.md"],
  [/^docs\/CONTRIBUTING\.md$/, "contributing.md"],
  [/^docs\/api\/index\.md$/, "api/index.md"],
  [/^docs\/api\/@web-toggle-point\/(.+)$/, "api/$1"],
  [/^packages\/([^/]+)\/docs\/README\.md$/, "packages/$1/index.md"],
  [/^packages\/([^/]+)\/docs\/CHANGELOG\.md$/, "packages/$1/changelog.md"],
  [/^examples\/README\.md$/, "examples/index.md"],
  [/^examples\/([^/]+)\/README\.md$/, "examples/$1/index.md"],
  [/^examples\/([^/]+)\/src\/.+\/([^/]+)\/README\.md$/, "examples/$1/$2.md"]
];

export const excludedPages = [
  "docs/CHANGELOG.md",
  "examples/*/docs/**",
  "packages/*/*.md",
  "test/**"
];

export const getPage = (source: string) => {
  const match = pages.find(([pattern]) => pattern.test(source));
  return match && source.replace(...match);
};
