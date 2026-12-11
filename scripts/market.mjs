// Generate a DSH format-1 market index pinned to a published Git commit.
import { readFileSync, writeFileSync } from "node:fs";
const [ownerRepo, commit] = process.argv.slice(2);
if (!/^[\w.-]+\/[\w.-]+$/.test(ownerRepo || "") ||
    !/^[a-f0-9]{40}$/.test(commit || "")) {
  throw new Error("Usage: npm run market -- OWNER/REPO COMMIT_SHA");
}
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const url = "https://github.com/" + ownerRepo;
const output = {
  format: 1,
  title: "智能体插件",
  description: "轻量级 DSH 界面自定义插件",
  plugins: [{
    name: pkg.name,
    title: "智能体品牌",
    description: "将侧栏左上角标识替换为「智能体」。",
    icon: "./icon.svg",
    repository: { url },
    metadata: { keywords: pkg.keywords },
    versions: [{
      version: pkg.version,
      publishTimestamp: Math.floor(Date.now() / 1000),
      source: { type: "git", url: url + ".git", commit },
      engines: { dsh: pkg.engines.dsh },
    }],
  }],
};
writeFileSync(new URL("../market.json", import.meta.url), JSON.stringify(output, null, 2) + "\n");
console.log("market.json generated for " + ownerRepo + "@" + commit);
