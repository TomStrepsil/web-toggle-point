import { spawn } from "child_process";

export interface Package {
  name: string;
  location: string;
  version: string;
  private: boolean | null;
  workspaceDependencies: Record<string, string> | null;
}

const getPackages = () =>
  new Promise<Package[]>((resolve) => {
    const query = spawn("npm", ["query", ".workspace"]);
    const transform = spawn("jq", [
      "map({ name, location, version, private, workspaceDependencies: (.dependencies + .peerDependencies) })"
    ]);
    query.stdout.pipe(transform.stdin);
    let output = new Uint8Array(0);
    transform.stdout.on("data", (data) => {
      const new_output = new Uint8Array(output.length + data.length);
      new_output.set(output);
      new_output.set(data, output.length);
      output = new_output;
    });
    transform.on("close", async () => {
      const workspaces = JSON.parse(new TextDecoder().decode(output));
      resolve(workspaces);
    });
  });

export default getPackages;
