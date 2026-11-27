import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

describe("no-text-in-code", () => {
  function getTsxFiles(dir: string): string[] {
    if (!fs.existsSync(dir)) return [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    let results: string[] = [];
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results = results.concat(getTsxFiles(full));
      } else if (entry.name.endsWith(".tsx")) {
        results.push(full);
      }
    }
    return results;
  }

  it("ensures no raw text or text attributes in tsx files outside content", () => {
    const files = [...getTsxFiles("src/app"), ...getTsxFiles("src/components")];

    const violations: string[] = [];
    const textAttrs = new Set(["title", "alt", "aria-label", "placeholder"]);

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      const sourceFile = ts.createSourceFile(
        filePath,
        content,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX
      );

      function visit(node: ts.Node) {
        if (ts.isJsxText(node)) {
          const text = node.text.trim();
          if (/[a-zA-Z]/.test(text)) {
            const { line } = sourceFile.getLineAndCharacterOfPosition(
              node.getStart()
            );
            violations.push(
              `${filePath}:${line + 1} - raw JSX text: "${text}"`
            );
          }
        } else if (ts.isJsxAttribute(node)) {
          const attrName = node.name.getText(sourceFile);
          if (textAttrs.has(attrName) && node.initializer) {
            if (ts.isStringLiteral(node.initializer)) {
              const text = node.initializer.text.trim();
              if (/[a-zA-Z]/.test(text)) {
                const { line } = sourceFile.getLineAndCharacterOfPosition(
                  node.getStart()
                );
                violations.push(
                  `${filePath}:${line + 1} - attribute "${attrName}" has literal text: "${text}"`
                );
              }
            }
          }
        }
        ts.forEachChild(node, visit);
      }

      visit(sourceFile);
    }

    expect(
      violations,
      `Found hardcoded text in JSX files:\n${violations.join("\n")}`
    ).toEqual([]);
  });
});
