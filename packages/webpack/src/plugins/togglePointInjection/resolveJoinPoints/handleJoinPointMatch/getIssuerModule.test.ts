import getIssuerModule from "./getIssuerModule";
import type { Compilation } from "webpack";
import type { ResolveData } from "../../types";

describe("getIssuerModule", () => {
  const issuerModule = { resource: "test-resource" };

  it("should return the module that matches the issuer from the resolve data context", () => {
    expect(
      getIssuerModule({
        compilation: {
          modules: new Set([{ resource: "test-other-resource" }, issuerModule])
        } as unknown as Compilation,
        resolveData: {
          contextInfo: {
            issuer: issuerModule.resource
          }
        } as ResolveData
      })
    ).toBe(issuerModule);
  });
});
