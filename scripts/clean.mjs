import fs from "fs";
import path from "path";
import { globby } from "globby";

const PROJECT_ROOT = process.cwd();

const BASE_TARGETS = [
  "node_modules",
  "dist",
  ".next",
  ".turbo/cache",
  ".turbo/cookies",
  ".vercel",
  ".cache",
  "*.tsbuildinfo",
  ".eslintcache",
];

// 扩展到 apps 和 packages 子目录
const WORKSPACES = ["apps", "packages"];

const TARGETS = [
  ...BASE_TARGETS,
  ...WORKSPACES.flatMap((dir) =>
    BASE_TARGETS.map((target) => `${dir}/*/${target}`)
  ),
];

console.log("🔍 Glob Patterns:", TARGETS);

const clean = async () => {
  console.log("🧹 Cleaning cache...");

  const paths = await globby(TARGETS, {
    cwd: PROJECT_ROOT,
    absolute: true,
    onlyDirectories: true,
    gitignore: false, // 禁用 gitignore 避免误过滤
    dot: true, // 包含以点开头的目录
  });

  if (paths.length === 0) {
    console.warn("⚠️ No matching paths found.");
    return;
  }

  for (const p of paths) {
    try {
      fs.rmSync(p, { recursive: true, force: true });
      console.log(`✅ Deleted: ${path.relative(PROJECT_ROOT, p)}`);
    } catch (err) {
      console.warn(`❌ Failed to delete ${p}: ${err.message}`);
    }
  }

  console.log("🎉 Clean complete!");
};

clean();