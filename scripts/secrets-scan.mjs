import { execSync } from "node:child_process";
import fs from "node:fs";

// Check if gitleaks is installed on system
let hasGitleaks = false;
try {
  execSync("gitleaks version", { stdio: "ignore" });
  hasGitleaks = true;
} catch {
  hasGitleaks = false;
}

if (hasGitleaks) {
  try {
    execSync("gitleaks detect --no-git -v", { stdio: "inherit" });
    process.exit(0);
  } catch (err) {
    process.exit(err.status || 1);
  }
}

// Fallback scanner if gitleaks is not on PATH yet (per Q14)
console.log(
  "Note: gitleaks not found on PATH. Running fallback secret scan..."
);

try {
  const tracked = execSync("git ls-files .env.local", {
    encoding: "utf8",
  }).trim();
  if (tracked) {
    console.error("FAIL: .env.local is tracked by git!");
    process.exit(1);
  }
} catch {
  // Ignored
}

const secretPatterns = [
  /sk-[a-zA-Z0-9]{20,}/,
  /ghp_[a-zA-Z0-9]{20,}/,
  /BEGIN (RSA|EC|OPENSSH) PRIVATE KEY/,
  /password\s*[:=]\s*["'][^"']{4,}["']/i,
];

let findings = 0;
function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (
        entry.name !== "node_modules" &&
        entry.name !== ".next" &&
        entry.name !== ".git"
      ) {
        scanDir(fullPath);
      }
    } else if (
      entry.isFile() &&
      !entry.name.endsWith(".png") &&
      !entry.name.endsWith(".ico")
    ) {
      const content = fs.readFileSync(fullPath, "utf8");
      for (const pattern of secretPatterns) {
        if (pattern.test(content)) {
          console.error(`Potential secret found in ${fullPath}`);
          findings++;
        }
      }
    }
  }
}

scanDir("src");
scanDir("scripts");

if (findings > 0) {
  console.error(`Secret scan failed with ${findings} findings.`);
  process.exit(1);
}

console.log("Secret scan passed: 0 findings.");
process.exit(0);
