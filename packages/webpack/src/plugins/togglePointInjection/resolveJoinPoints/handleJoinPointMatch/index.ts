import { SCHEME, JOIN_POINTS } from "../../constants";
import getIssuerModule from "./getIssuerModule";
import resourceProxyExistsInRequestChain from "./resourceProxyExistsInRequestChain";
import type { Compilation } from "webpack";
import type { ResolveData } from "../../types";

const handleJoinPointMatch = ({
  resource,
  compilation,
  resolveData
}: {
  resource: string;
  compilation: Compilation;
  resolveData: ResolveData;
}) => {
  const proxyResource = `${SCHEME}:${JOIN_POINTS}:${resource}`;
  const issuerModule = getIssuerModule({
    compilation,
    resolveData
  });
  if (issuerModule) {
    const { moduleGraph } = compilation;
    if (
      resourceProxyExistsInRequestChain({
        moduleGraph,
        issuerModule,
        proxyResource
      })
    ) {
      return;
    }
  }

  resolveData.request = proxyResource;
};

export default handleJoinPointMatch;
