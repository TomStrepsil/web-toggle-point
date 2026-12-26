/**
 * Pass JSON from the server to the browser, for [isomorphic or "universal"](https://en.wikipedia.org/wiki/Isomorphic_JavaScript) applications.
 * @module @web-toggle-point/ssr
 */
import serializationFactory from "./serializationFactory";
import withJsonIsomorphism from "./withJsonIsomorphism";
export { withJsonIsomorphism, serializationFactory };
export type * from "./types";
