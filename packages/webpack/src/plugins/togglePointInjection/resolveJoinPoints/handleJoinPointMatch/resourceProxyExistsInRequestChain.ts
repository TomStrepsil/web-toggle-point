import type { Module, ModuleGraph, NormalModule } from "webpack";

const resourceProxyExistsInRequestChain = ({
  moduleGraph,
  issuerModule,
  proxyResource
}: {
  moduleGraph: ModuleGraph;
  issuerModule: Module;
  proxyResource: string;
}) => {
  const queue = [issuerModule];
  const visited = new WeakSet();
  while (queue.length) {
    const node = queue.shift()!;
    if ((node as NormalModule).resource === proxyResource) {
      return true;
    }

    if (visited.has(node)) {
      continue;
    }
    visited.add(node);

    const incomingConnections = moduleGraph.getIncomingConnections(node);
    queue.push(
      ...new Set(
        [...incomingConnections]
          .map(({ originModule }) => originModule)
          .filter((module): module is Module => Boolean(module))
      )
    );
  }
  return false;
};

export default resourceProxyExistsInRequestChain;
