/**
 * migrate-semantic-aliases.js
 * ───────────────────────────
 * Lee todos los archivos .css / .tsx / .ts en src/ y reemplaza:
 *   1. var(--semantic-alias)  →  var(--core-token)
 *   2. Clases Tailwind con alias  →  Clases con core token
 *
 * Tokens que NO se migran (tienen valores directos, no son aliases):
 *   --border-white, --hover-border, --shadow-ultra-subtle, --chart-inactive
 *
 * En globals.css solo migra secciones de USO (body, utilities, etc.),
 * NO las definiciones de variables en :root/:dark/@theme.
 */

const fs = require("fs");
const path = require("path");

// ──────────────────────────────────────────────
//  MAPEO DE MIGRACIÓN:  alias  →  core token
// ──────────────────────────────────────────────
const VAR_MIGRATIONS = {
  // Text / Labels
  "text-strong":            "label-primary",
  "text-muted":             "label-secondary",
  "text-soft":              "label-tertiary",

  // Surfaces / Backgrounds
  "background":             "bg-primary",
  "foreground":             "label-primary",
  "surface-app":            "bg-primary",
  "surface-sidebar":        "bg-secondary",
  "surface-card":           "bg-secondary",
  "surface-solid":          "bg-secondary",    // ⚠️ en dark es bg-tertiary – revisar manualmente
  "surface-hover":          "overlay",

  // Borders
  "border-default":         "separator-opaque",
  "border-subtle":          "separator-opaque",
  "border-strong":          "separator-opaque",
  "border-divider-level-1": "separator",

  // Hover
  "hover-bg":               "overlay",

  // Fills
  "fill-primary-alias":     "fill-primary",
  "fill-secondary-alias":   "fill-secondary",

  // Charts
  "chart-bar-active-bg":    "primary",
  "chart-bar-inactive-bg":  "chart-inactive",
  "chart-bar-active-cap":   "primary",
  "chart-bar-inactive-cap": "chart-inactive",
};

// Tailwind class migrations:  oldSuffix → newSuffix
// e.g. "bg-surface-card" → "bg-bg-secondary"
const TW_PREFIXES = [
  "bg", "text", "border", "ring", "outline", "fill", "stroke",
  "accent", "caret", "decoration", "divide", "placeholder",
  "shadow", "from", "via", "to",
];

// Build TW migration map:  full-old-class → full-new-class
const TW_MIGRATIONS = {};
for (const [alias, core] of Object.entries(VAR_MIGRATIONS)) {
  for (const prefix of TW_PREFIXES) {
    TW_MIGRATIONS[`${prefix}-${alias}`] = `${prefix}-${core}`;
  }
}

// ──────────────────────────────────────────────
//  File walking
// ──────────────────────────────────────────────
const EXTENSIONS = new Set([".tsx", ".ts", ".css", ".jsx", ".js"]);
const IGNORE_DIRS = new Set(["node_modules", ".next", "dist", ".git"]);
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const GLOBALS_CSS = path.resolve(SRC, "app", "globals.css");

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(full));
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      results.push(full);
    }
  }
  return results;
}

// ──────────────────────────────────────────────
//  Determine if a line is a CSS variable DEFINITION
//  (should NOT be migrated in globals.css)
// ──────────────────────────────────────────────
function isDefinitionLine(line) {
  const trimmed = line.trim();
  // Matches:  --variable-name: value;
  return /^--[\w-]+\s*:/.test(trimmed);
}

function isCommentLine(line) {
  const trimmed = line.trim();
  return trimmed.startsWith("/*") || trimmed.startsWith("*") || trimmed.startsWith("//");
}

// ──────────────────────────────────────────────
//  Migration logic
// ──────────────────────────────────────────────

// Build regex for var(--alias)
const aliasNames = Object.keys(VAR_MIGRATIONS);
const varRegex = new RegExp(
  `var\\(\\s*--(${aliasNames.map(a => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join("|")})\\s*\\)`,
  "g"
);

// Build regex for Tailwind class replacements
// We need to be careful to match word boundaries
const twOldClasses = Object.keys(TW_MIGRATIONS);
const twRegex = new RegExp(
  `(?<![\\w-])(${twOldClasses.map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join("|")})(?![\\w])`,
  "g"
);

const files = walk(SRC);
let totalReplacements = 0;
let totalFiles = 0;
const report = [];
const warnings = [];

for (const filePath of files) {
  const isGlobalsCss = path.resolve(filePath) === GLOBALS_CSS;
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  let fileChanges = 0;
  const fileReport = [];

  const newLines = lines.map((line, idx) => {
    const lineNum = idx + 1;

    // In globals.css, skip definition lines and comments
    if (isGlobalsCss) {
      if (isDefinitionLine(line) || isCommentLine(line)) {
        return line;
      }
    }

    let newLine = line;

    // 1. Replace var(--alias) → var(--core)
    newLine = newLine.replace(varRegex, (match, alias) => {
      const core = VAR_MIGRATIONS[alias];
      if (!core) return match;

      const replacement = `var(--${core})`;
      fileReport.push({
        line: lineNum,
        from: `var(--${alias})`,
        to: replacement,
        type: "var()",
      });
      fileChanges++;

      // Flag surface-solid for manual review
      if (alias === "surface-solid") {
        warnings.push({
          file: path.relative(ROOT, filePath).replace(/\\/g, "/"),
          line: lineNum,
          msg: `⚠️ --surface-solid → --bg-secondary (en dark mode era --bg-tertiary, verificar visualmente)`,
        });
      }

      return replacement;
    });

    // 2. Replace Tailwind classes (only in .tsx/.ts/.jsx/.js files)
    if (!filePath.endsWith(".css")) {
      newLine = newLine.replace(twRegex, (match) => {
        // Don't replace inside var() which we already handled
        // Don't replace inside CSS variable definitions
        if (line.includes("--color-")) return match;

        const replacement = TW_MIGRATIONS[match];
        if (!replacement) return match;

        fileReport.push({
          line: lineNum,
          from: match,
          to: replacement,
          type: "tw-class",
        });
        fileChanges++;
        return replacement;
      });
    }

    return newLine;
  });

  if (fileChanges > 0) {
    fs.writeFileSync(filePath, newLines.join("\n"), "utf-8");
    totalReplacements += fileChanges;
    totalFiles++;
    const relPath = path.relative(ROOT, filePath).replace(/\\/g, "/");
    report.push({ file: relPath, changes: fileReport });
  }
}

// ──────────────────────────────────────────────
//  Print report
// ──────────────────────────────────────────────
console.log(`\n${"═".repeat(60)}`);
console.log(`  MIGRACIÓN DE SEMANTIC ALIASES → CORE TOKENS`);
console.log(`${"═".repeat(60)}\n`);
console.log(`  Archivos modificados: ${totalFiles}`);
console.log(`  Total reemplazos:     ${totalReplacements}\n`);

for (const { file, changes } of report) {
  console.log(`\n📄 ${file}  (${changes.length} cambios)`);
  for (const c of changes) {
    console.log(`   L${c.line}  ${c.from}  →  ${c.to}  [${c.type}]`);
  }
}

if (warnings.length > 0) {
  console.log(`\n${"─".repeat(60)}`);
  console.log(`  ⚠️  ADVERTENCIAS (requieren revisión manual)`);
  console.log(`${"─".repeat(60)}`);
  for (const w of warnings) {
    console.log(`   📄 ${w.file}:${w.line}`);
    console.log(`      ${w.msg}`);
  }
}

console.log(`\n${"─".repeat(60)}`);
console.log(`  TOKENS NO MIGRADOS (valores directos, no aliases):`);
console.log(`${"─".repeat(60)}`);
console.log(`   --border-white      (directo: #FFFFFF / rgba dark)`);
console.log(`   --hover-border      (directo: rgba values)`);
console.log(`   --shadow-ultra-subtle (box-shadow value)`);
console.log(`   --chart-inactive    (directo: #E5E5EA / #1F1F1F dark)`);
console.log(`\n✅ Migración completada.\n`);
