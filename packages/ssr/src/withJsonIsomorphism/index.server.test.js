/**
 * @jest-environment node
 */
import withJsonIsomorphism from ".";
import serializationFactory from "../serializationFactory";
import { renderToStaticMarkup } from "react-dom/server";

const mockJSONScript = "test-json-script";
const mockSerialization = {
  getScriptReactElement: jest.fn(() => <script id={mockJSONScript} />),
  getJSONFromScript: jest.fn()
};
jest.mock("../serializationFactory", () => jest.fn(() => mockSerialization));

describe("withJsonIsomorphism, when rendering on the server", () => {
  let Wrapped, Test, markup;
  const testDiv = "test-wrapped-div";
  const scriptId = "test-script-id";
  const propName = "test-prop-name";
  const logWarning = Symbol("test-log-warning");
  const props = { ["test-key"]: Symbol("test-value") };
  const context = expect.anything();

  beforeEach(() => {
    jest.clearAllMocks();
    Wrapped = jest.fn(() => <div id={testDiv} />);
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

    it("should have not tried to retrieve the script tag", () => {
      expect(mockSerialization.getJSONFromScript).not.toHaveBeenCalled();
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
