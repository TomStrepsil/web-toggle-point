import { withJsonIsomorphism } from "@web-toggle-point/ssr";
import { render, screen } from "@testing-library/react";
import type { ComponentType, PropsWithChildren, ReactNode } from "react";
import type { SsrBackedFeaturesStoreFactoryOptions } from "../reactTypes";
import reactContextFeaturesStoreFactory from "./reactContextFeaturesStoreFactory";
import ssrBackedReactContextFeaturesStoreFactory from "./ssrBackedReactContextFeaturesStoreFactory";

const MockSSRBackedFeaturesProvider = vi.fn(
  ({ children }: PropsWithChildren) => (
    <div data-testid="test-ssr-backed-features-provider">{children}</div>
  )
);
vi.mock("@web-toggle-point/ssr", () => ({
  withJsonIsomorphism: vi.fn(() => MockSSRBackedFeaturesProvider)
}));
const mockOtherStuff = {
  [Symbol("rest")]: Symbol("rest")
};
const mockReactContextFeaturesStoreFactory = {
  providerFactory: vi.fn(),
  ...mockOtherStuff
};
vi.mock("./reactContextFeaturesStoreFactory", () => ({
  default: vi.fn(() => mockReactContextFeaturesStoreFactory)
}));

describe("ssrBackedReactContextFeaturesStoreFactory", () => {
  let props: SsrBackedFeaturesStoreFactoryOptions,
    result: ReturnType<typeof ssrBackedReactContextFeaturesStoreFactory>;

  beforeEach(() => {
    props = {
      toggleType: "test-toggle-type",
      logWarning: vi.fn()
    };
  });

  const makeCommonAssertions = () => {
    it("should call the reactContextStoreFactory with the toggleType", () => {
      expect(reactContextFeaturesStoreFactory).toHaveBeenCalledWith({
        toggleType: props.toggleType
      });
    });

    it("should return an object with a providerFactory method and whatever else the reactContextStoreFactory returns", () => {
      expect(result).toEqual({
        providerFactory: expect.any(Function),
        ...mockOtherStuff
      });
    });

    describe("when calling the providerFactory method", () => {
      let Provider: ReturnType<typeof result.providerFactory>;

      beforeEach(() => {
        Provider = result.providerFactory();
      });

      it("should create a reactContextStore via the reactContextStoreFactory", () => {
        expect(
          mockReactContextFeaturesStoreFactory.providerFactory
        ).toHaveBeenCalled();
      });

      it("should create an SSR-backed react component that serializes the provided value in a script with a namespace & named id, using the supplied toggleType", () => {
        expect(withJsonIsomorphism).toHaveBeenCalledWith(
          expect.any(Function),
          props.logWarning,
          {
            scriptId: expect.any(String),
            propName: props.toggleType
          }
        );
      });

      describe("when rendering the returned component", () => {
        const value = Symbol("test-value");
        const mockChild = "test-child";
        const MockChild = () => <div data-testid={mockChild} />;
        beforeEach(() => {
          render(
            <Provider value={value}>
              <MockChild />
            </Provider>
          );
        });

        it("should pass the value to the SSR-backed component", () => {
          expect(MockSSRBackedFeaturesProvider).toHaveBeenCalledWith(
            expect.objectContaining({
              [props.toggleType]: value
            }),
            expect.anything()
          );
        });

        it("should render the children", () => {
          expect(screen.getByTestId(mockChild)).toBeInTheDocument();
        });
      });
    });
  };

  describe("when a namespace is supplied", () => {
    beforeEach(() => {
      props = {
        ...props,
        namespace: "test-namespace"
      };
      result = ssrBackedReactContextFeaturesStoreFactory(props);
    });

    makeCommonAssertions();

    it("should create the ssr-backed component with a namespaced script id", () => {
      result.providerFactory();

      expect(withJsonIsomorphism).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        expect.objectContaining({
          scriptId: `${props.namespace}_${props.toggleType}`
        })
      );
    });
  });

  describe("when a namespace is not supplied", () => {
    beforeEach(() => {
      result = ssrBackedReactContextFeaturesStoreFactory(props);
    });

    makeCommonAssertions();

    it("should create the ssr-backed component with a default namespaced script id", () => {
      result.providerFactory();

      expect(withJsonIsomorphism).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        expect.objectContaining({
          scriptId: `toggles_${props.toggleType}`
        })
      );
    });
  });

  describe("when given a type for the features", () => {
    interface TestFeatures {
      feature: { bucket: string };
    }

    it("should not need a value for the provider, since the browser reads it from the page", () => {
      const { providerFactory } =
        ssrBackedReactContextFeaturesStoreFactory<TestFeatures>(props);

      expectTypeOf(providerFactory).returns.toEqualTypeOf<
        ComponentType<{ children?: ReactNode; value?: TestFeatures }>
      >();
    });

    it("should get features of that type", () => {
      const { getFeatures } =
        ssrBackedReactContextFeaturesStoreFactory<TestFeatures>(props);

      expectTypeOf(getFeatures).returns.toEqualTypeOf<
        TestFeatures | undefined
      >();
    });
  });
});
