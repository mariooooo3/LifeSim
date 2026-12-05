#!/usr/bin/env node
/**
 * Builds the `lifesim` agent skill.
 *
 *   node scripts/build-skill.mjs          -> bundles skill-src/lifesim-cli.ts into
 *                                            skill/lifesim/scripts/lifesim.mjs
 *   node scripts/build-skill.mjs --zip    -> also packs dist-skill/lifesim.zip,
 *                                            with SKILL.md at the zip root
 *
 * The bundle is intentionally NOT minified: marketplaces (e.g. Agensi) reject
 * obfuscated or minified code during their security scan.
 */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = join(root, "skill", "lifesim");
const outfile = join(skillDir, "scripts", "lifesim.mjs");

const banner = `#!/usr/bin/env node
// LifeSim skill engine — https://github.com/mariooooo3/LifeSim
// Deterministic city-life simulation: 10 utility-AI NPCs, one week, ~500 real cities.
// Usage: node scripts/lifesim.mjs help
// Safety: no network, no file system access, no environment variables, no child processes.
//         Reads only its CLI arguments and writes JSON to stdout.
// Requires Node.js >= 18. Generated from skill-src/lifesim-cli.ts — do not edit by hand.`;

await build({
  entryPoints: [join(root, "skill-src", "lifesim-cli.ts")],
  outfile,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node18",
  minify: false,
  keepNames: false,
  sourcemap: false,
  legalComments: "none",
  charset: "utf8",
  tsconfig: join(root, "skill-src", "tsconfig.json"),
  banner: { js: banner },
  logLevel: "info",
});

if (process.argv.includes("--zip")) {
  const forbidden = new Set([".DS_Store", "Thumbs.db", "desktop.ini"]);
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (forbidden.has(name)) throw new Error(`Remove ${p} before packing`);
      if (statSync(p).isDirectory()) walk(p);
    }
  };
  walk(skillDir);

  const distDir = join(root, "dist-skill");
  mkdirSync(distDir, { recursive: true });
  const zipPath = join(distDir, "lifesim.zip");
  if (existsSync(zipPath)) rmSync(zipPath);

  // SKILL.md must sit at the root of the zip (Agensi's upload format), so pack
  // the contents of skill/lifesim rather than the folder itself.
  const entries = readdirSync(skillDir).sort();
  // bsdtar (bundled with Windows 10+ and macOS) writes a zip when the name ends in .zip.
  // On Linux, fall back to Info-ZIP.
  if (process.platform === "linux") {
    execFileSync("zip", ["-r", "-X", zipPath, ...entries], { cwd: skillDir, stdio: "inherit" });
  } else {
    execFileSync("tar", ["-a", "-c", "-f", zipPath, ...entries], { cwd: skillDir, stdio: "inherit" });
  }
  console.log(`Packed ${zipPath}`);
}
