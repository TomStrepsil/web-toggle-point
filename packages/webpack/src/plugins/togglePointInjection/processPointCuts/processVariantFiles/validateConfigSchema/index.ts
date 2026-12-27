import { PLUGIN_NAME } from "../../../constants";
import { relative } from "path";
import { validate } from "schema-utils";
import type { Schema } from "schema-utils";
import configSchema from "./configSchema.json";
import type { ToggleConfig } from "../../../types";

const validateConfigSchema = ({
  configFile,
  appRoot,
  path
}: {
  configFile: ToggleConfig | null;
  appRoot: string;
  path: string;
}) => {
  const description = "toggle config";
  validate(configSchema as Schema, configFile as ToggleConfig, {
    name: PLUGIN_NAME,
    baseDataPath: description,
    postFormatter: (formattedError) =>
      formattedError.replace(description, relative(appRoot, path))
  });
};

export default validateConfigSchema;
