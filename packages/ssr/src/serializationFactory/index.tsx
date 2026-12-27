import type { Serialization, SerializationOptions } from "../types";

const serialize = (content: unknown) =>
  JSON.stringify(content ?? null).replace(
    /[<\u0080-\uffff]/g,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`
  );

/**
 * Create methods for passing JSON from the server to the browser, in a `<script type="application/json">`.
 * @param options - The `id` of the script, and how to log warnings.
 * @returns Methods to serialize content on the server, and deserialize it in the browser.
 * @example
 * ```ts
 * import { serializationFactory } from "@web-toggle-point/ssr";
 *
 * const { getScriptMarkup, getJSONFromScript } = serializationFactory({
 *   id: "app_features",
 *   logWarning: console.warn
 * });
 *
 * // on the server
 * const markup = getScriptMarkup({ content: { feature: "variant-1" } });
 *
 * // in the browser
 * const features = getJSONFromScript(); // { feature: "variant-1" }
 * ```
 */
const serializationFactory = ({
  id,
  logWarning
}: SerializationOptions): Serialization => ({
  getScriptMarkup({ content }) {
    return `<script id="${id}" type="application/json">${serialize(content)}</script>`;
  },
  getScriptReactElement({ content }) {
    return (
      <script
        id={id}
        type="application/json"
        dangerouslySetInnerHTML={{ __html: serialize(content) }}
      />
    );
  },
  getJSONFromScript() {
    const script = globalThis.document?.querySelector(`#${id}`);
    if (!script) {
      return undefined;
    }

    const input = script.textContent;
    let output = null;
    try {
      output = JSON.parse(input as string);
    } catch {
      logWarning(`Invalid JSON found in markup: "${input}"`);
    }

    return output;
  }
});

export default serializationFactory;
