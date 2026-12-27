import type { Compilation, NormalModule } from "webpack";
import type { ResolveData } from "../../types";

const getIssuerModule = ({
  compilation: { modules },
  resolveData: {
    contextInfo: { issuer }
  }
}: {
  compilation: Pick<Compilation, "modules">;
  resolveData: ResolveData;
}) => {
  for (const module of modules) {
    if ((module as NormalModule).resource === issuer) {
      return module;
    }
  }
};

export default getIssuerModule;
