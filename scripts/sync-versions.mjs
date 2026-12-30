import { readFileSync, writeFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
const targetVersion = process.env.npm_package_version || pkg.version;

if (manifest.version !== targetVersion) {
  manifest.version = targetVersion;
  writeFileSync("manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
}

let versions = {};
try {
  versions = JSON.parse(readFileSync("versions.json", "utf8"));
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}

if (versions[targetVersion] !== manifest.minAppVersion) {
  versions[targetVersion] = manifest.minAppVersion;
  writeFileSync("versions.json", `${JSON.stringify(versions, null, 2)}\n`);
}
