import fs from "node:fs";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const unpinned = [];

function checkDeps(deps) {
  if (!deps) return;
  for (const [name, version] of Object.entries(deps)) {
    if (version.startsWith("^") || version.startsWith("~")) {
      unpinned.push(`${name}: ${version}`);
    }
  }
}

checkDeps(pkg.dependencies);
checkDeps(pkg.devDependencies);

if (unpinned.length > 0) {
  console.error("Found unpinned dependencies in package.json:");
  for (const item of unpinned) {
    console.error(`  - ${item}`);
  }
  process.exit(1);
}

console.log("All dependencies in package.json are pinned to exact versions.");
process.exit(0);
