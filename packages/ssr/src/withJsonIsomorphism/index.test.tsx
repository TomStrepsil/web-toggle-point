import withJsonIsomorphism from ".";
import serializationFactory from "../serializationFactory";
import { render } from "@testing-library/react";
import { forwardRef, memo } from "react";
import type {
  ComponentProps,
  ComponentType,
  ForwardedRef,
  ReactNode
} from "react";
import type { RenderResult } from "@testing-library/react";
import type { Mock } from "vitest";

type TestProps = Record<string, unknown>;

const mockSerialization = {
  getScriptReactElement: vi.fn(() => <script />),
  getJSONFromScript: vi.fn()
};
vi.mock("../serializationFactory", () => ({
  default: vi.fn(() => mockSerialization)
}));

describe("withJsonIsomorphism", () => {
  let Wrapped: Mock<(props: TestProps) => ReactNode>,
    Test: ComponentType<TestProps>,
    props: TestProps;
  const scriptId = "test-script-id";
  const propName = "test-prop-name";
  const logWarning = vi.fn();
  const context = expect.anything();

  beforeEach(() => {
    vi.clearAllMocks();
    props = {
      ["test-key"]: Symbol("test-value")
    };
    Wrapped = vi.fn(() => <div />);
  });

  describe("when there is no script in the document", () => {
    const value = Symbol("test-prop-value");

    beforeEach(() => {
      mockSerialization.getJSONFromScript.mockReturnValue(undefined);
      Test = withJsonIsomorphism(Wrapped, logWarning, {
        scriptId,
        propName
      });
      render(<Test {...{ ...props, [propName]: value }} />);
    });

    it("should pass the value from the prop to the component, from the first render", () => {
      expect(Wrapped.mock.calls[0][0]).toEqual({ ...props, [propName]: value });
    });

    it("should create the script from the value", () => {
      expect(mockSerialization.getScriptReactElement).toHaveBeenCalledWith({
        content: value
      });
    });
  });

  describe("when the script contains null, but a value is passed as a prop", () => {
    beforeEach(() => {
      mockSerialization.getJSONFromScript.mockReturnValue(null);
      Test = withJsonIsomorphism(Wrapped, logWarning, {
        scriptId,
        propName
      });
      render(<Test {...{ ...props, [propName]: Symbol("test-value") }} />);
    });

    it("should pass null to the component on first render, to match the server-rendered markup", () => {
      expect(Wrapped.mock.calls[0][0]).toEqual({ ...props, [propName]: null });
    });
  });

  describe("when hydrating on the client", () => {
    let rerender: RenderResult["rerender"];
    const testEncodedContent = `{ "test-key": "test-value" }`;
    const extractedContent = Symbol("test-extracted-content");

    beforeEach(() => {
      Test = withJsonIsomorphism(Wrapped, logWarning, {
        scriptId,
        propName
      });
      mockSerialization.getJSONFromScript.mockReturnValue(extractedContent);

      const script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/json";
      script.textContent = testEncodedContent;
      document.body.appendChild(script);

      ({ rerender } = render(<Test {...props} />));
    });

    it("should have created the serialization factory, passing the appropriate script id, and a method to log warnings if the JSON is malformed", () => {
      expect(serializationFactory).toHaveBeenCalledWith(
        expect.objectContaining({
          id: scriptId,
          logWarning
        })
      );
    });

    it("should have retrieved the values from the json script", () => {
      expect(mockSerialization.getJSONFromScript).toHaveBeenCalled();
    });

    it("should pass the extracted content to the component with the provided prop name", () => {
      expect(Wrapped).toHaveBeenCalledWith(
        expect.objectContaining({
          [propName]: extractedContent
        }),
        context
      );
    });

    describe("when new props are passed to the component", () => {
      beforeEach(() => {
        vi.clearAllMocks();
      });

      const makeCommonAssertions = () => {
        it("should not try to retrieve the script tag again", () => {
          expect(mockSerialization.getJSONFromScript).not.toHaveBeenCalled();
        });
      };

      describe("and the server-rendered prop is updated", () => {
        const newProps = {
          [propName]: Symbol("test-new-value"),
          ["test-new-key"]: Symbol("test-new-value")
        };

        beforeEach(() => {
          rerender(<Test {...newProps} />);
        });

        makeCommonAssertions();

        it("should pass the new props to the child component", () => {
          expect(Wrapped).toHaveBeenCalledWith(newProps, context);
        });
      });

      describe("and the server-rendered prop is not updated", () => {
        const newProps = {
          ...props,
          ["test-new-key"]: Symbol("test-new-value")
        };

        beforeEach(() => {
          rerender(<Test {...newProps} />);
        });

        makeCommonAssertions();

        it("should pass the new props to the child component, but preserve the server rendered prop", () => {
          expect(Wrapped).toHaveBeenCalledWith(
            {
              ...newProps,
              [propName]: extractedContent
            },
            context
          );
        });
      });
    });
  });

  describe("when given a component with known props", () => {
    interface KnownProps {
      serialized: string;
      other: number;
    }

    type ExpectedComponent = ComponentType<{
      serialized?: string;
      other: number;
    }>;

    const options = { scriptId, propName: "serialized" } as const;
    const Component = ({ serialized, other }: KnownProps) => (
      <i>
        {serialized}
        {other}
      </i>
    );
    const ComponentWithRef = (
      { serialized }: KnownProps,
      ref: ForwardedRef<HTMLElement>
    ) => <i ref={ref}>{serialized}</i>;

    it("should only make the serialized prop optional, for a function component", () => {
      const Test = withJsonIsomorphism(Component, logWarning, options);

      expectTypeOf(Test).branded.toEqualTypeOf<ExpectedComponent>();
    });

    it("should only make the serialized prop optional, for a memo component", () => {
      const Test = withJsonIsomorphism(memo(Component), logWarning, options);

      expectTypeOf(Test).branded.toEqualTypeOf<ExpectedComponent>();
    });

    it("should only make the serialized prop optional, and not accept a ref, for a component that forwards a ref", () => {
      const Test = withJsonIsomorphism(
        forwardRef(ComponentWithRef),
        logWarning,
        options
      );

      expectTypeOf(Test).toExtend<ComponentType<{ other: number }>>();
      expectTypeOf(Test).not.toExtend<ComponentType<{ serialized: string }>>();
      expectTypeOf<ComponentProps<typeof Test>>().not.toHaveProperty("ref");
    });

    it("should keep the props of each member of a union, for a component that has one", () => {
      type Link = { kind: "link"; href: string };
      type Button = { kind: "button"; onPress: () => void };
      const Component = ({
        serialized
      }: { serialized: string } & (Link | Button)) => <i>{serialized}</i>;
      const Test = withJsonIsomorphism(Component, logWarning, options);

      expectTypeOf(Test).branded.toEqualTypeOf<
        ComponentType<{ serialized?: string } & (Link | Button)>
      >();
    });

    it("should only accept the name of a prop that the component has", () => {
      expectTypeOf(withJsonIsomorphism).toBeCallableWith(
        Component,
        logWarning,
        options
      );
      withJsonIsomorphism(Component, logWarning, {
        scriptId,
        // @ts-expect-error -- not a prop of the component
        propName: "missing"
      });
    });
  });
});
