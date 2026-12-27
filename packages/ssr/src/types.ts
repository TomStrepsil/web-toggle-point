import type { ReactElement } from "react";

/**
 * Called with a warning, to log.
 */
export type LogWarning = (message: string) => void;

/**
 * Options accepted by {@link serializationFactory}.
 */
export interface SerializationOptions {
  /**
   * The `id` attribute of the script that holds the content.
   */
  id: string;
  /**
   * Called when the script contains malformed JSON, which should only be possible if it was modified between the server and the browser.
   */
  logWarning: LogWarning;
}

/**
 * Content to serialize.
 */
export interface SerializableContent {
  /**
   * The content of the script, which must be supported by [`JSON.stringify`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify). The script contains `null` if this is omitted.
   */
  content?: unknown;
}

/**
 * Methods for passing JSON from the server to the browser, in a script that is not executed.
 */
export interface Serialization {
  /**
   * Get the markup of a script that contains the content, to include in a page.
   *
   * Any `<` is escaped, so that the content cannot close the script. Non-ASCII characters are also escaped, so that it does not depend on the encoding of the page.
   */
  getScriptMarkup: (params: SerializableContent) => string;
  /**
   * Get a React element for a script that contains the content. Equivalent to {@link getScriptMarkup}.
   */
  getScriptReactElement: (params: SerializableContent) => ReactElement;
  /**
   * Get the content of the script from the current page.
   *
   * Returns `undefined` if there is no such script, or `null` if it is malformed.
   */
  getJSONFromScript: () => unknown;
}

/**
 * The props of a component wrapped by {@link withJsonIsomorphism}, for which the serialized prop is optional.
 *
 * Each member of a union of props is kept.
 * @typeParam TProps - The props of the component.
 * @typeParam TPropName - The name of the prop to serialize.
 */
export type JsonIsomorphismProps<
  TProps,
  TPropName extends PropertyKey
> = TProps extends unknown
  ? Omit<TProps, TPropName> & Partial<Pick<TProps, TPropName & keyof TProps>>
  : never;

/**
 * Options accepted by {@link withJsonIsomorphism}.
 * @typeParam TPropName - The name of the prop to serialize.
 */
export interface JsonIsomorphismOptions<TPropName extends string = string> {
  /**
   * The `id` attribute of the script that holds the value.
   */
  scriptId: string;
  /**
   * The name of the prop to serialize.
   */
  propName: TPropName;
}
