import { Git, RepoUrl } from "./constants.js";

export async function FindLatest(desiredVersion: string): Promise<string> {
  if (desiredVersion === "main") {
    return "main";
  }

  const list = await Git.listRemote(["--tags", RepoUrl]);
  const versions: string[] = [];
  list.split("\n").forEach((line) => {
    const match = line.match(/refs\/tags\/(v?\d+\.\d+\.\d+)/);
    if (match) {
      versions.push(match[1]);
    }
  });
  const sorted = versions.sort((a, b) =>
    a.localeCompare(b, undefined, {
      numeric: true,
      sensitivity: "base"
    })
  );

  if (desiredVersion === "latest") {
    const latest = sorted[sorted.length - 1];
    if (!latest) {
      throw new Error("No release tags found in repository");
    }
    return latest;
  }

  if (sorted.includes(desiredVersion)) {
    return desiredVersion;
  }

  throw new Error(`Version ${desiredVersion} not found in repository tags`);
}
