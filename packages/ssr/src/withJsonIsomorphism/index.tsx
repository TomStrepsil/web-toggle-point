import serializationFactory from "../serializationFactory";
import { useState, useEffect } from "react";
import type { ComponentType } from "react";
import type { JsonIsomorphismOptions, LogWarning } from "../types";

// eslint-disable-next-line no-empty -- https://github.com/babel/babel/issues/15156
{
}
/**
 * A React Higher-Order-Component that allows serializing data during server-side rendering, via a preceding "application/json" script,
 * which are then realised into a prop when first hydrating on the client. It will be reactive to subsequent non-`undefined` prop values,
 * for that prop.
 * The initial value is read from the script, if there is one in the document, otherwise the value passed as a prop is used.
 * @memberof module:web-toggle-point-ssr
 * @inner
 * @function
 * @param {external:React.Component} WrappedComponent The React component that will receive the props.
 * @param {external:HostApplication.logWarning} logWarning a method that logs warnings; will be used when malformed JSON is found in the backing store.
 * @param {object} params parameters
 * @param {string} params.scriptId The id attribute of the backing application/json script.
 * @param {string} params.propName The name of the prop to inject into the wrapped React component.
 * @returns {external:React.Component} Wrapped react component.
 * @example
 * const logWarning = (warning) => console.log(warning);
 * const scriptId = "app_features";
 * const propName = "features";
 * export default withJsonIsomorphism(MyReactComponent, logWarning, { scriptId, propName });
 */
const withJsonIsomorphism = <TProps extends object>(
  WrappedComponent: ComponentType<TProps>,
  logWarning: LogWarning,
  { scriptId, propName }: JsonIsomorphismOptions
): ComponentType<Partial<TProps>> => {
  const serialization = serializationFactory({ id: scriptId, logWarning });
  const WithJsonIsomorphism = ({
    [propName]: value,
    ...rest
  }: Record<string, unknown>) => {
    const [state, setState] = useState(() => {
      const initialValue = serialization.getJSONFromScript();
      return initialValue === undefined ? value : initialValue;
    });

    useEffect(() => {
      if (value !== undefined) {
        setState(value);
      }
    }, [state, value]);

    return (
      <>
        {serialization.getScriptReactElement({
          content: state ?? null
        })}
        <WrappedComponent {...({ [propName]: state, ...rest } as TProps)} />
      </>
    );
  };

  return WithJsonIsomorphism as ComponentType<Partial<TProps>>;
};

export default withJsonIsomorphism;
