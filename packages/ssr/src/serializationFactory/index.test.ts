import serializationFactory from "./index";
import { render } from "@testing-library/react";
import type { Serialization } from "../types";

describe("serializationFactory", () => {
  const logWarning = vi.fn();
  const id = "test-id";
  const content = { test: "</script><!--<script>" };
  const escapedContent = String.raw`{"test":"\u003c/script>\u003c!--\u003cscript>"}`;
  let serialization: Serialization;

  beforeEach(() => {
    logWarning.mockClear();
    serialization = serializationFactory({ id, logWarning });
  });

  it("should return an object with three methods", () => {
    expect(serialization).toMatchObject({
      getScriptMarkup: expect.any(Function),
      getScriptReactElement: expect.any(Function),
      getJSONFromScript: expect.any(Function)
    });
  });

  describe("when getting script markup", () => {
    let result: string;

    beforeEach(() => {
      const { getScriptMarkup } = serialization;
      result = getScriptMarkup({ content });
    });

    it("should return a string containing a JSON script tag, with content that cannot close the script", () => {
      expect(result).toStrictEqual(
        `<script id="${id}" type="application/json">${escapedContent}</script>`
      );
    });

    it("should be readable from the document as the original content", () => {
      document.body.innerHTML = result;
      expect(serialization.getJSONFromScript()).toStrictEqual(content);
      document.body.innerHTML = "";
    });
  });

  describe("when getting script markup for content with non-ASCII characters", () => {
    const content = { "test-é": "😀 日本" };
    let result: string;

    beforeEach(() => {
      result = serialization.getScriptMarkup({ content });
    });

    it("should return a string containing only ASCII characters, to be independent of the encoding of the page", () => {
      expect(result).toStrictEqual(
        String.raw`<script id="${id}" type="application/json">{"test-\u00e9":"\ud83d\ude00 \u65e5\u672c"}</script>`
      );
    });

    it("should be readable from the document as the original content", () => {
      document.body.innerHTML = result;
      expect(serialization.getJSONFromScript()).toStrictEqual(content);
      document.body.innerHTML = "";
    });
  });

  describe("when getting script markup without any content", () => {
    it("should return a string containing a script tag with a null value", () => {
      expect(serialization.getScriptMarkup({})).toStrictEqual(
        `<script id="${id}" type="application/json">null</script>`
      );
    });
  });

  describe("when rendering a scriptReactElement with React", () => {
    let result: HTMLElement;
    beforeEach(() => {
      const { getScriptReactElement } = serialization;
      ({ container: result } = render(getScriptReactElement({ content })));
    });

    it("should return a react element containing a JSON script tag, with content that cannot close the script", () => {
      // oxlint-disable-next-line testing-library/no-node-access -- script elements have no role to query by
      expect(result.firstChild).toMatchSnapshot();
    });
  });

  describe("when rendering a scriptReactElement without any content", () => {
    it("should render a script tag with a null value", () => {
      const { container } = render(serialization.getScriptReactElement({}));

      expect(container.innerHTML).toStrictEqual(
        `<script id="${id}" type="application/json">null</script>`
      );
    });
  });

  describe("when getting JSON from script", () => {
    let result: unknown;
    const validJsonString =
      '{"test-experiment-a":{"test-prop-1":"test-value-1"},"test-experiment-b":{"test-prop-2":"test-value-2"}}';

    const invalidJsonString =
      '{"test-experiment-a":{"test-prop-1":"test-value-1"},"test-experiment-b":{"test-prop-2":"test-value-2"},}';

    const jsonObject = {
      "test-experiment-a": { "test-prop-1": "test-value-1" },
      "test-experiment-b": { "test-prop-2": "test-value-2" }
    };

    describe("when a valid JSON string is passed", () => {
      beforeEach(() => {
        const { getJSONFromScript } = serialization;
        document.body.innerHTML = `<script id="${id}" type="application/json">${validJsonString}</script>`;
        result = getJSONFromScript();
      });

      afterEach(() => {
        document.body.innerHTML = "";
      });

      it("should return a valid object", () => {
        expect(result).toStrictEqual(jsonObject);
      });

      it("should not have called any logger warning", () => {
        expect(logWarning).not.toHaveBeenCalled();
      });
    });

    describe("when there is no matching script in the document", () => {
      beforeEach(() => {
        const { getJSONFromScript } = serialization;
        document.body.innerHTML = "";
        result = getJSONFromScript();
      });

      it("should return undefined", () => {
        expect(result).toBeUndefined();
      });

      it("should not have logged a warning", () => {
        expect(logWarning).not.toHaveBeenCalled();
      });
    });

    describe("when an invalid JSON string is passed", () => {
      beforeEach(() => {
        const { getJSONFromScript } = serialization;
        document.body.innerHTML = `<script id="${id}" type="application/json">${invalidJsonString}</script>`;
        result = getJSONFromScript();
      });

      it("should have logged a warning", () => {
        expect(logWarning).toHaveBeenCalledWith(
          `Invalid JSON found in markup: "${invalidJsonString}"`
        );
      });

      it("should return null", () => {
        expect(result).toStrictEqual(null);
      });
    });
  });
});
