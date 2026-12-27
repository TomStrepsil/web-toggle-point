interface MockModule {
  resource: string;
}

interface MockGraphOptions {
  depth: number;
  siblingsAtEachDepthCount: number;
}

type MockConnections = Generator<{ originModule: MockModule }, undefined>;

const issuersMap = new WeakMap<MockModule, MockModule[]>();
let nodeCount = 0;
const createNode = (): MockModule => ({
  resource: `test-resource-${++nodeCount}`
});

const createGraph = (
  node: MockModule,
  depth: number,
  siblingsAtEachDepthCount: number
) => {
  const issuers =
    depth === 0
      ? []
      : Array.from({ length: siblingsAtEachDepthCount }, createNode);
  issuersMap.set(node, issuers);
  issuers.forEach((parent) =>
    createGraph(parent, depth - 1, siblingsAtEachDepthCount)
  );
};

export const createMockGraph = ({
  depth,
  siblingsAtEachDepthCount
}: MockGraphOptions) => {
  const rootNode = createNode();
  createGraph(rootNode, depth, siblingsAtEachDepthCount);

  const getIncomingConnections = vi.fn(function* (
    module: MockModule
  ): MockConnections {
    function* traverse(node: MockModule): MockConnections {
      if (node.resource === module.resource) {
        yield* issuersMap.get(node)!.map((node) => ({
          originModule: node
        }));
      }
      for (const issuer of issuersMap.get(node)!) {
        yield* traverse(issuer);
      }
    }
    yield* traverse(rootNode);
  });

  return { rootNode, getIncomingConnections };
};
