// @vitest-environment node
import withJsonIsomorphism from ".";
import serializationFactory from "../serializationFactory";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType, ReactNode } from "react";
import type { Mock } from "vitest";

type TestProps = Record<string, unknown>;

const mockJSONScript = "test-json-script";
const mockSerialization = {
  getScriptReactElement: vi.fn(() => <script id={mockJSONScript} />),
  getJSONFromScript: vi.fn()
};
vi.mock("../serializationFactory", () => ({
  default: vi.fn(() => mockSerialization)
}));

describe("withJsonIsomorphism, when rendering on the server", () => {
  let Wrapped: Mock<(props: TestProps) => ReactNode>,
    Test: ComponentType<TestProps>,
    markup: string;
  const testDiv = "test-wrapped-div";
  const scriptId = "test-script-id";
  const propName = "test-prop-name";
  const logWarning = vi.fn();
  const props = { ["test-key"]: Symbol("test-value") };
  const context = expect.anything();

  beforeEach(() => {
    vi.clearAllMocks();
    Wrapped = vi.fn(() => <div id={testDiv} />);
    Test = withJsonIsomorphism(Wrapped, logWarning, {
      scriptId,
      propName
    });
  });

  const makeCommonAssertions = () => {
    it("should add the script, followed by the child component", () => {
      expect(markup).toBe(
        `<script id="${mockJSONScript}"></script><div id="${testDiv}"></div>`
      );
    });

    it("should have created the serialization factory, passing the appropriate script id", () => {
      expect(serializationFactory).toHaveBeenCalledWith(
        expect.objectContaining({
          id: scriptId
        })
      );
    });

    it("should pass the other props to the child component", () => {
      expect(Wrapped).toHaveBeenCalledWith(
        expect.objectContaining(props),
        context
      );
    });
  };

  describe("and there is some content provided", () => {
    const content = "test-content";

    beforeEach(() => {
      markup = renderToStaticMarkup(
        <Test {...{ ...props, [propName]: content }} />
      );
    });

    makeCommonAssertions();

    it("should create the script from the content", () => {
      expect(mockSerialization.getScriptReactElement).toHaveBeenCalledWith({
        content
      });
    });

    it("should pass the content to the child component", () => {
      expect(Wrapped).toHaveBeenCalledWith(
        expect.objectContaining({ [propName]: content }),
        context
      );
    });
  });

  describe("and no content is provided", () => {
    beforeEach(() => {
      markup = renderToStaticMarkup(<Test {...props} />);
    });

    makeCommonAssertions();

    it("should create an empty script", () => {
      expect(mockSerialization.getScriptReactElement).toHaveBeenCalledWith({
        content: null
      });
    });
  });
});
