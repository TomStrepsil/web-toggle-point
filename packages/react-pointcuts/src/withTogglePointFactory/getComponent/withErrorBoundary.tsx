import { Component, forwardRef, createContext } from "react";
import type { ForwardedRef } from "react";
import type { AnyComponent, OnVariantError } from "../../types";

const ForwardedRefContext = createContext<ForwardedRef<unknown>>(null);

const withErrorBoundary = ({
  Variant,
  onVariantError,
  fallback
}: {
  Variant: AnyComponent;
  onVariantError: OnVariantError;
  fallback: AnyComponent;
}): AnyComponent => {
  class TogglePointErrorBoundary extends Component<
    object,
    { hasError: boolean }
  > {
    constructor(props: object) {
      super(props);
      this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
      return { hasError: true };
    }

    componentDidCatch(error: Error) {
      error.message = `Variant errored, rendering fallback: ${error.message}`;
      onVariantError(error);
    }

    static contextType = ForwardedRefContext;

    render() {
      const Component = this.state.hasError ? fallback : Variant;

      return <Component {...this.props} ref={this.context} />;
    }
  }

  const TogglePointErrorBoundaryWithRef = forwardRef((props, ref) => (
    <ForwardedRefContext.Provider value={ref}>
      <TogglePointErrorBoundary {...props} />
    </ForwardedRefContext.Provider>
  ));
  TogglePointErrorBoundaryWithRef.displayName = `withErrorBoundary(${
    Variant.displayName || Variant.name || "Component"
  })`;

  return TogglePointErrorBoundaryWithRef;
};

export default withErrorBoundary;
