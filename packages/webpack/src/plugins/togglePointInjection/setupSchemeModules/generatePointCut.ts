import type { PointCut } from "../types.js";

const generatePointCut = ({
  pointCuts,
  joinPointPath
}: {
  pointCuts: PointCut[];
  joinPointPath: string;
}) => {
  const pointCutName = joinPointPath.slice(1);
  const {
    togglePointModule,
    toggleHandler = "@web-toggle-point/webpack/pathSegmentToggleHandler"
  } = pointCuts.find(({ name }) => name === pointCutName)!;

  return `import togglePoint from "${togglePointModule}";
import handler from "${toggleHandler}";
export default (rest) => handler({ togglePoint, ...rest });`;
};

export default generatePointCut;
