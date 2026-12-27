import withTogglePointFactory from ".";
import { render, screen } from "@testing-library/react";
import useCodeMatches from "../useCodeMatches";
import getComponent from "./getComponent";
import getHooksFromPlugins from "../getHooksFromPlugins";
import { createRef, forwardRef } from "react";
import type { ForwardedRef } from "react";
import type { RenderResult } from "@testing-library/react";
import type { AnyComponent, CodeMatches, FeaturesMap } from "../types";

const mockMatches: CodeMatches<AnyComponent> = {
  matchedFeatures: [],
  matchedVariant: null
};
vi.mock("../useCodeMatches", () => ({ default: vi.fn(() => mockMatches) }));
const mockCodeSelectionPlugins = Symbol("test-plugins");
const mockVariantErrorPlugins = Symbol("test-plugins");
vi.mock("../getHooksFromPlugins", () => ({
  default: vi.fn(
    (_: unknown, type: "onCodeSelected" | "onVariantError") =>
      ({
        onCodeSelected: mockCodeSelectionPlugins,
        onVariantError: mockVariantErrorPlugins
      })[type]
  )
}));
const mockVariedComponent = "test-component";
const renderMockVariedComponent = vi.fn(
  (_: object, ref: ForwardedRef<HTMLDivElement>) => (
    <div ref={ref} data-testid={mockVariedComponent} />
  )
);
const MockVariedComponent = forwardRef(renderMockVariedComponent);

vi.mock("./getComponent", () => ({
  default: vi.fn(() => MockVariedComponent)
}));

describe("withTogglePointFactory", () => {
  let rerender: RenderResult["rerender"];
  const featuresMap: FeaturesMap<AnyComponent> = new Map([
    ["test-feature", new Map()]
  ]);
  const inboundProps = { "test-prop": Symbol("test-value") };
  const mockPlugins = [{ name: "test-plugin1" }, { name: "test-plugin2" }];
  const mockActiveFeatures = {
    "test-feature": Symbol("test-active-feature")
  };
  const getActiveFeatures = vi.fn(() => mockActiveFeatures);

  let Toggled: AnyComponent;

  describe.each`
    inputVariantKey | expectedVariantKey
    ${undefined}    | ${"bucket"}
    ${"test-key"}   | ${"test-key"}
  `(
    "when given a variant key of $inputVariantKey",
    ({ inputVariantKey, expectedVariantKey }) => {
      const makeCommonAssertions = (mockComponent: AnyComponent) => {
        beforeEach(() => {
          mockMatches.matchedFeatures = [
            ["test-feature", Symbol("test-features")]
          ];
          mockMatches.matchedVariant = {
            codeRequest: { default: () => "test-variant" },
            variables: {}
          };
          vi.clearAllMocks();
          const withTogglePoint = withTogglePointFactory({
            getActiveFeatures,
            variantKey: inputVariantKey,
            plugins: mockPlugins
          });
          Toggled = withTogglePoint({ default: mockComponent }, featuresMap);
        });

        it("should get code selection plugins", () => {
          expect(getHooksFromPlugins).toHaveBeenCalledWith(
            mockPlugins,
            "onCodeSelected"
          );
        });

        it("should get variant errored plugins", () => {
          expect(getHooksFromPlugins).toHaveBeenCalledWith(
            mockPlugins,
            "onVariantError"
          );
        });

        const makeRenderedAssertions = () => {
          it("should render the varied component, passing the inbound props provided to the HOC", () => {
            expect(screen.getByTestId(mockVariedComponent)).toBeInTheDocument();
            const ref = expect.toBeOneOf([null, expect.anything()]);
            expect(renderMockVariedComponent).toHaveBeenCalledWith(
              inboundProps,
              ref
            );
          });

          it("should check for code matches, based on the result of the getActiveFeatures method passed and the potential code paths on disk", () => {
            expect(useCodeMatches).toHaveBeenCalledWith({
              featuresMap,
              variantKey: expectedVariantKey,
              activeFeatures: mockActiveFeatures
            });
          });
        };

        const makeGetComponentAssertions = () => {
          it("should get a component, based on the matched features, matched variant, code require context and input component as a fallback, passing the appropriate plugins that include a code selection hook", () => {
            const { matchedFeatures, matchedVariant } = mockMatches;
            expect(getComponent).toHaveBeenCalledWith({
              matchedFeatures,
              matchedVariant,
              control: mockComponent,
              codeSelectionPlugins: mockCodeSelectionPlugins,
              variantErrorPlugins: mockVariantErrorPlugins
            });
          });
        };

        const makeCommonAssertions = () => {
          makeRenderedAssertions();
          makeGetComponentAssertions();

          describe("when the component re-renders", () => {
            beforeEach(() => {
              vi.mocked(getComponent).mockClear();
            });

            describe("and the matched features have updated", () => {
              beforeEach(() => {
                mockMatches.matchedFeatures = [
                  ["test-feature", Symbol("test-new-features")]
                ];
              });

              describe("and the matched variant has updated", () => {
                beforeEach(() => {
                  mockMatches.matchedVariant = {
                    codeRequest: { default: () => "test-new-variant" },
                    variables: {}
                  };
                  rerender(<Toggled {...inboundProps} />);
                });

                makeRenderedAssertions();
                makeGetComponentAssertions();
              });

              describe("and the matched variant has not updated", () => {
                beforeEach(() => {
                  rerender(<Toggled {...inboundProps} />);
                });

                makeRenderedAssertions();
                makeGetComponentAssertions();
              });
            });

            describe("and the active features have not updated", () => {
              beforeEach(() => {
                rerender(<Toggled {...inboundProps} />);
              });

              it("should not get the component again, to avoid needless re-execution", () => {
                expect(getComponent).not.toHaveBeenCalled();
              });

              makeRenderedAssertions();
            });
          });
        };

        describe("When the consumer passes a ref", () => {
          const mockRef = createRef<HTMLDivElement>();

          beforeEach(() => {
            ({ rerender } = render(
              <Toggled {...inboundProps} ref={mockRef} />
            ));
          });

          it("should pass the ref to the varied component", () => {
            expect(screen.getByTestId(mockVariedComponent)).toBe(
              mockRef.current
            );
          });

          makeCommonAssertions();
        });

        describe("When the consumer does not pass a ref", () => {
          beforeEach(() => {
            ({ rerender } = render(<Toggled {...inboundProps} />));
          });

          makeCommonAssertions();
        });
      };

      describe("when the given fallback component has a displayName", () => {
        const mockComponent = () => null;
        mockComponent.displayName = "test-component";

        makeCommonAssertions(mockComponent);

        it("should name the HOC with the fallback component's display name wrapped in 'withTogglePoint'", () => {
          expect(Toggled.displayName).toBe(
            `withTogglePoint(${mockComponent.displayName})`
          );
        });
      });

      describe("when the given fallback component does not have a displayName, but has a function name", () => {
        const mockComponent = () => null;

        makeCommonAssertions(mockComponent);

        it("should name the HOC with the fallback component's name wrapped in 'withTogglePoint'", () => {
          expect(Toggled.displayName).toBe(`withTogglePoint(mockComponent)`);
        });
      });

      describe("when the given fallback component does not have a displayName or a function name", () => {
        makeCommonAssertions(() => null);

        it("should name the HOC with 'Component' wrapped in 'withTogglePoint'", () => {
          expect(Toggled.displayName).toBe(`withTogglePoint(Component)`);
        });
      });
    }
  );
});
