import { describe, expect, it } from "vitest";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scan } from "../src/scanner";
import { Vulnerability } from "../src/types";

function writeFixture(
  dir: string,
  deps: Record<string, string>,
  devDeps: Record<string, string> = {},
): Promise<void> {
  return writeFile(
    join(dir, "package.json"),
    JSON.stringify({
      name: "fixture-app",
      version: "1.0.0",
      dependencies: deps,
      devDependencies: devDeps,
    }),
  );
}

function writeLockfile(
  dir: string,
  entries: Array<{
    name: string;
    version: string;
    dev?: boolean;
  }>,
): Promise<void> {
  const packages: Record<string, unknown> = {
    "": { name: "fixture-app", version: "1.0.0" },
  };

  for (const entry of entries) {
    packages[`node_modules/${entry.name}`] = {
      version: entry.version,
      resolved: `https://registry.npmjs.org/${entry.name}/-${entry.name}-${entry.version}.tgz`,
      integrity: `sha512-v2${entry.name}`,
      dev: entry.dev ?? false,
    };
  }

  return writeFile(
    join(dir, "package-lock.json"),
    JSON.stringify({
      lockfileVersion: 2,
      requires: true,
      packages,
    }),
  );
}

describe("scan", () => {
  it("scans a temp fixture project end-to-end", async () => {
    const dir = await mkdtemp(join(tmpdir(), "depmend-scan-"));

    try {
      await writeFixture(dir, {
        lodash: "^4.17.21",
        express: "^4.18.2",
      });
      await writeLockfile(dir, [
        { name: "lodash", version: "4.17.21" },
        { name: "express", version: "4.18.2" },
        { name: "jest", version: "29.0.0", dev: true },
        { name: "typescript", version: "5.4.0", dev: true },
      ]);

      const result = await scan(dir);

      expect(result.ecosystem).toBe("npm");
      expect(typeof result.scannedAt).toBe("string");
      expect(new Date(result.scannedAt).toISOString()).toBe(result.scannedAt);

      const tree = result.tree;
      expect(tree.root).toBe(dir);
      expect(tree.dependencies.get("lodash")?.version).toBe("4.17.21");
      expect(tree.dependencies.get("express")?.version).toBe("4.18.2");
      expect(tree.dependencies.get("jest")?.isDevDependency).toBe(true);
      expect(tree.dependencies.get("typescript")?.isDevDependency).toBe(true);
      expect(tree.dependencies.get("lodash")?.resolved).toContain(
        "registry.npmjs.org",
      );

      // Safe versions produce no vulnerabilities.
      expect(Array.isArray(result.vulnerabilities)).toBe(true);
      expect(result.vulnerabilities).toEqual([]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("populates vulnerabilities for vulnerable dependency versions", async () => {
    const dir = await mkdtemp(join(tmpdir(), "depmend-scan-vuln-"));

    try {
      await writeFixture(dir, {
        lodash: "^4.17.20",
        minimist: "^1.2.5",
      });
      await writeLockfile(dir, [
        { name: "lodash", version: "4.17.20" },
        { name: "minimist", version: "1.2.5" },
      ]);

      const result = await scan(dir);

      expect(result.vulnerabilities.length).toBeGreaterThan(0);

      const lodashVuln = result.vulnerabilities.find(
        (v: Vulnerability) => v.packageName === "lodash",
      );
      expect(lodashVuln).toBeDefined();
      expect(lodashVuln!.id).toBe("GHSA-4728-2v6g-jv3j");
      expect(lodashVuln!.severity).toBe("critical");
      expect(lodashVuln!.fixedVersion).toBe("4.17.21");

      const minimistVuln = result.vulnerabilities.find(
        (v: Vulnerability) => v.packageName === "minimist",
      );
      expect(minimistVuln).toBeDefined();
      expect(minimistVuln!.id).toBe("CVE-2021-43139");
      expect(minimistVuln!.severity).toBe("high");
      expect(minimistVuln!.fixedVersion).toBe("1.2.6");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("throws when projectRoot is a file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "depmend-scan-file-"));
    try {
      const filePath = join(dir, "package.json");
      await writeFile(filePath, "{}");

      await expect(scan(filePath)).rejects.toThrow(
        "Project root is not a directory: " + filePath,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("throws when projectRoot does not exist", async () => {
    const dir = await mkdtemp(join(tmpdir(), "depmend-scan-missing-"));
    const missingPath = join(dir, "does-not-exist");

    await expect(scan(missingPath)).rejects.toThrow(
      "Project root is not a directory: " + missingPath,
    );
  });

  it("works when projectRoot is a valid directory", async () => {
    const dir = await mkdtemp(join(tmpdir(), "depmend-scan-valid-"));
    try {
      const result = await scan(dir);

      expect(result.ecosystem).toBe("npm");
      expect(result.tree.root).toBe(dir);
      expect(result.tree.dependencies.size).toBe(0);
      expect(result.vulnerabilities).toEqual([]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
