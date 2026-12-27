import { POINT_CUTS, SCHEME } from "../../constants.js";
import importCodeGenerator from "./importCodeGenerator.js";
import type { JoinPointFiles } from "../../types.js";

const generateJoinPoint = ({
  joinPointFiles,
  joinPointPath
}: {
  joinPointFiles: JoinPointFiles;
  joinPointPath: string;
}) => {
  const {
    pointCut: { name },
    variantPathMap
  } = joinPointFiles.get(joinPointPath)!;
  const pointCutImport = `import pointCut from "${SCHEME}:${POINT_CUTS}:/${name}";`;

  const code = importCodeGenerator({ joinPointPath, variantPathMap });

  return `${pointCutImport}
${code}
export default pointCut({ joinPoint, variantPathMap });`;
};

export default generateJoinPoint;
