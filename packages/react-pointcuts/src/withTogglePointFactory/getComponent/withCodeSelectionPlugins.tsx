import { forwardRef } from "react";
import type { AnyComponent, OnCodeSelected, PluginWith } from "../../types";

const wrap = (
  {
    Component,
    useHook,
    name
  }: { Component: AnyComponent; useHook: OnCodeSelected; name?: string },
  rest: object
): AnyComponent => {
  const WithTogglePointPlugin = forwardRef((props, ref) => {
    useHook(rest);

    return <Component {...props} ref={ref} />;
  });

  WithTogglePointPlugin.displayName = `With${name}(${
    Component.displayName || Component.name || "Component"
  })`;

  return WithTogglePointPlugin;
};

const withCodeSelectionPlugins = ({
  Component,
  codeSelectionPlugins,
  ...rest
}: {
  Component: AnyComponent;
  codeSelectionPlugins: PluginWith<"onCodeSelected">[];
}): AnyComponent => {
  for (const { onCodeSelected: useHook, name } of codeSelectionPlugins) {
    Component = wrap(
      {
        Component,
        useHook,
        name
      },
      rest
    );
  }

  return Component;
};

export default withCodeSelectionPlugins;
