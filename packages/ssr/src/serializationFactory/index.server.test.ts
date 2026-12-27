// @vitest-environment node
import serializationFactory from ".";

describe("serializationFactory, when there is no document", () => {
  const logWarning = vi.fn();
  let result: unknown;

  beforeEach(() => {
    const { getJSONFromScript } = serializationFactory({
      id: "test-id",
      logWarning
    });
    result = getJSONFromScript();
  });

  it("should return undefined when getting JSON from script", () => {
    expect(result).toBeUndefined();
  });

  it("should not have logged a warning", () => {
    expect(logWarning).not.toHaveBeenCalled();
  });
});
