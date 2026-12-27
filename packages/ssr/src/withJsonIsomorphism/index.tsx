import serializationFactory from "../serializationFactory";
import { useState, useEffect } from "react";
import type {
  ComponentProps,
  ComponentPropsWithoutRef,
  ComponentType
} from "react";
import type { JsonIsomorphismOptions, LogWarning } from "../types";

/**
 * Wrap a React component, so that the value of a prop on the server becomes its initial value in the browser.
 *
 * The wrapped component is preceded by a `<script type="application/json">` that holds the value. The initial value is read from the script, if there is one in the document, otherwise the prop is used. Any later value of the prop that is not `undefined` replaces it.
 * @typeParam TComponent - The type of the component.
 * @typeParam TPropName - The name of the prop to serialize.
 * @param WrappedComponent - The component that receives the prop.
 * @param logWarning - Called when the script contains malformed JSON.
 * @param options - The `id` of the script, and the name of the prop.
 * @returns The wrapped component, for which the serialized prop is optional. It does not accept a ref.
 * @example
 * ```ts
 * import { withJsonIsomorphism } from "@web-toggle-point/ssr";
 *
 * export default withJsonIsomorphism(MyReactComponent, console.warn, {
 *   scriptId: "app_features",
 *   propName: "features"
 * });
 * ```
 */
const withJsonIsomorphism = <
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any -- components are application-defined, with any props */
  TComponent extends ComponentType<any>,
  TPropName extends keyof ComponentPropsWithoutRef<TComponent> & string
>(
  WrappedComponent: TComponent,
  logWarning: LogWarning,
  { scriptId, propName }: JsonIsomorphismOptions<TPropName>
): ComponentType<
  Omit<ComponentPropsWithoutRef<TComponent>, TPropName> &
    Partial<Pick<ComponentPropsWithoutRef<TComponent>, TPropName>>
> => {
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
        <WrappedComponent
          {...({ [propName]: state, ...rest } as ComponentProps<TComponent>)}
        />
      </>
    );
  };

  return WithJsonIsomorphism;
};

export default withJsonIsomorphism;
