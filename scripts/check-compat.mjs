// Verify published upstream package contracts before widening engines.dsh.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const versions = process.argv[2] ? [process.argv[2]] : manifest.engines.dsh.split(/\s*\|\|\s*/);
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
function unpack(name, version, temp) {
  const spec = "@deepseek-ai/" + name + "@" + version;
  const output = execFileSync(npm, [
    "pack", spec, "--silent", "--registry=https://registry.npmjs.org",
    "--pack-destination", temp,
  ], { encoding: "utf8", shell: process.platform === "win32" }).trim();
  const directory = join(temp, name);
  mkdirSync(directory);
  execFileSync("tar", ["-xzf", join(temp, output), "-C", directory]);
  return (...parts) => readFileSync(join(directory, "package", ...parts), "utf8");
}
function check(version, temp) {
  const sidebar = unpack("dsh-client-ui-sidebar", version, temp);
  const brand = unpack("dsh-client-ui-brand-official", version, temp);
  const web = unpack("dsh-web-app", version, temp);
  const renderer = unpack("dsh-client-ui-renderer", version, temp);
  for (const key of ["sidebar.brand.mark", "sidebar.brand.name"]) {
    assert.ok(sidebar("src", "client", "index.ts").includes("'" + key + "': { kind: 'single'"), "slot declaration changed: " + key);
    assert.ok(brand("src", "client", "index.ts").includes(key), "official brand slot changed: " + key);
    assert.ok(sidebar("src", "client", "SidebarRoot.tsx").includes("renderSlot('" + key + "'"), "sidebar renderer changed: " + key);
  }
  const patch = web("cordis.patch.yml");
  assert.match(patch, /id:\s*ui-brand-official\s*\n\s*name:\s*['"]?@deepseek-ai\/dsh-client-ui-brand-official/);
  const registry = renderer("src", "client", "registry.ts");
  assert.match(registry, /inject\(/);
  assert.match(registry, /entries\(/);
  assert.match(registry, /register/);
  assert.match(brand("lib", "client.js"), /window\.__ModuleLoader__\.load/);
  console.log("Published DSH " + version + " branding contracts verified.");
}

for (const version of versions) {
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
    throw new Error("Use exact DSH versions: " + version);
  }
  const temp = mkdtempSync(join(tmpdir(), "agent-brand-compat-"));
  try {
    check(version, temp);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
