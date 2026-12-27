import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const redirects = {
  "module-web-toggle-point-features": "packages/features/",
  "module-web-toggle-point-react-pointcuts": "api/react-pointcuts",
  "module-web-toggle-point-ssr": "api/ssr",
  "module-web-toggle-point-webpack": "api/webpack/plugins"
};

const writeLegacyRedirects = async ({
  outDir,
  siteUrl
}: {
  outDir: string;
  siteUrl: string;
}) => {
  await Promise.all(
    Object.entries(redirects).map(([name, page]) =>
      writeFile(
        join(outDir, `${name}.html`),
        `<!doctype html>
<title>Moved</title>
<link rel="canonical" href="${siteUrl}${page}">
<meta http-equiv="refresh" content="0; url=${siteUrl}${page}">
<a href="${siteUrl}${page}">This page has moved</a>
`
      )
    )
  );
};

export default writeLegacyRedirects;
