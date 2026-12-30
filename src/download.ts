import * as tc from "@actions/tool-cache";
import * as core from "@actions/core";
import { RepoUrl } from "./constants.js";
import { AssetName, HarborPlatform } from "./platform.js";

function getOwnerAndRepo(repoUrl: string): { owner: string; repo: string } {
  const match = repoUrl.match(/github\.com[:/](.+?)\/(.+?)(?:\.git)?$/);
  if (!match) {
    throw new Error(`Could not parse GitHub repository URL: ${repoUrl}`);
  }
  return {
    owner: match[1],
    repo: match[2]
  };
}

export async function DownloadAndExtractRelease(
  version: string,
  platform: HarborPlatform
): Promise<[string, string]> {
  const { owner, repo } = getOwnerAndRepo(RepoUrl);
  const assetName = AssetName(version, platform);
  // e.g. https://github.com/goharbor/harbor-cli/releases/download/v0.0.19/harbor-cli_0.0.19_darwin_arm64.tar.gz
  const assetUrl = `https://github.com/${owner}/${repo}/releases/download/${version}/${assetName}`;

  core.debug(`Downloading ${assetUrl}`);
  const downloadedPath = await tc.downloadTool(assetUrl);
  core.debug(`Downloaded archive to ${downloadedPath}`);

  const extractedPath =
    platform.extension === "zip"
      ? await tc.extractZip(downloadedPath)
      : await tc.extractTar(downloadedPath);
  core.debug(`Extracted archive to ${extractedPath}`);

  return [extractedPath, downloadedPath];
}

export async function DownloadChecksum(version: string): Promise<string> {
  const { owner, repo } = getOwnerAndRepo(RepoUrl);
  const checksumUrl = `https://github.com/${owner}/${repo}/releases/download/${version}/checksums.txt`;
  const downloadedPath = await tc.downloadTool(checksumUrl);
  core.debug(`Downloaded checksum file to ${downloadedPath}`);
  return downloadedPath;
}
