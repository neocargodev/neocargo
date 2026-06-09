/**
 * scan-semantic-aliases.js
 * ────────────────────────
 * Escanea el código fuente y detecta el uso de variables del bloque
 * "SEMANTIC ALIASES — Backward-compat layer" de globals.css.
 *
 * Busca tanto:
 *   1. var(--semantic-alias)  en archivos .css / .tsx / .ts
 *   2. clases de Tailwind que usen esos tokens (bg-surface-card, text-text-strong, etc.)
 *
 * Genera:  SEMANTIC_ALIASES_USAGE.md  en la raíz del proyecto.
 */

const fs = require("fs");
const path = require("path");

// ──────────────────────────────────────────────
// Mapeo:  alias semántico  →  token core equivalente
// ──────────────────────────────────────────────
const ALIAS_MAP = {
  // Surfaces
  "background":             { core: "bg-primary",        note: "var(--bg-primary)" },
  "foreground":             { core: "label-primary",     note: "var(--label-primary)" },
  "surface-app":            { core: "bg-primary",        note: "var(--bg-primary)" },
  "surface-sidebar":        { core: "bg-secondary",      note: "var(--bg-secondary)" },
  "surface-card":           { core: "bg-secondary",      note: "var(--bg-secondary)" },
  "surface-solid":          { core: "bg-secondary",      note: "var(--bg-secondary) / bg-tertiary en dark" },
  "surface-hover":          { core: "overlay",           note: "var(--overlay)" },

  // Text
  "text-strong":            { core: "label-primary",     note: "var(--label-primary)" },
  "text-muted":             { core: "label-secondary",   note: "var(--label-secondary)" },
  "text-soft":              { core: "label-tertiary",    note: "var(--label-tertiary)" },

  // Borders
  "border-default":         { core: "separator-opaque",  note: "var(--separator-opaque)" },
  "border-white":           { core: "(valor directo)",   note: "#FFFFFF / rgba(255,255,255,0.06) dark" },
  "border-subtle":          { core: "separator-opaque",  note: "var(--separator-opaque)" },
  "border-divider-level-1": { core: "separator",         note: "var(--separator)" },
  "border-strong":          { core: "separator-opaque",  note: "var(--separator-opaque)" },

  // Hover
  "hover-bg":               { core: "overlay",           note: "var(--overlay)" },
  "hover-border":           { core: "(valor directo)",   note: "rgba(17,17,17,0.12) / rgba(255,255,255,0.06) dark" },

  // Fills
  "fill-primary-alias":     { core: "fill-primary",      note: "var(--fill-primary)" },
  "fill-secondary-alias":   { core: "fill-secondary",    note: "var(--fill-secondary)" },

  // Misc
  "shadow-ultra-subtle":    { core: "(valor directo)",   note: "box-shadow value" },

  // Charts
  "chart-inactive":         { core: "(valor directo)",   note: "#E5E5EA / #1F1F1F dark" },
  "chart-bar-active-cap":   { core: "primary",           note: "var(--primary)" },
  "chart-bar-inactive-cap": { core: "chart-inactive",    note: "var(--chart-inactive)" },
  "chart-bar-active-bg":    { core: "primary",           note: "var(--primary)" },
  "chart-bar-inactive-bg":  { core: "chart-inactive",    note: "var(--chart-inactive)" },
};

// Tailwind utility prefixes que pueden consumir --color-* tokens
const TW_PREFIXES = [
  "bg", "text", "border", "ring", "outline", "fill", "stroke",
  "accent", "caret", "decoration", "divide", "placeholder",
  "shadow", "from", "via", "to",
];

// ──────────────────────────────────────────────
// File walking
// ──────────────────────────────────────────────
const EXTENSIONS = new Set([".tsx", ".ts", ".css", ".jsx", ".js"]);
const IGNORE_DIRS = new Set(["node_modules", ".next", "dist", ".git"]);
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");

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
// Build regex patterns
// ──────────────────────────────────────────────
const aliasNames = Object.keys(ALIAS_MAP);

// 1. var(--alias)  — captura el nombre del alias
const varPattern = new RegExp(
  `var\\(\\s*--(${aliasNames.map(a => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join("|")})\\s*\\)`,
  "g"
);

// 2. Tailwind classes:  prefix-aliasName  (word boundary)
//    e.g. bg-surface-card, text-text-strong, border-border-default
const twPatterns = [];
for (const alias of aliasNames) {
  for (const prefix of TW_PREFIXES) {
    // Match class-like usage: prefix-alias possibly followed by / (opacity) or space/quote/backtick
    twPatterns.push({
      regex: new RegExp(`(?<![\\w-])${prefix}-${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`, "g"),
      alias,
      twClass: `${prefix}-${alias}`,
    });
  }
}

// ──────────────────────────────────────────────
// Scan
// ──────────────────────────────────────────────
const GLOBALS_CSS = path.join(SRC, "app", "globals.css");

/** @type {Map<string, Array<{line: number, col: number, alias: string, matchType: string, snippet: string}>>} */
const results = new Map();

const files = walk(SRC);
let totalHits = 0;

for (const filePath of files) {
  // Skip globals.css itself — that's where they're defined
  if (path.resolve(filePath) === path.resolve(GLOBALS_CSS)) continue;

  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const fileHits = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    // Check var(--alias)
    let m;
    varPattern.lastIndex = 0;
    while ((m = varPattern.exec(line)) !== null) {
      fileHits.push({
        line: lineNum,
        col: m.index + 1,
        alias: m[1],
        matchType: "var()",
        snippet: line.trim(),
      });
    }

    // Check Tailwind classes
    for (const { regex, alias, twClass } of twPatterns) {
      regex.lastIndex = 0;
      while ((m = regex.exec(line)) !== null) {
        // Avoid false positives: don't match inside var() which we already captured
        const surroundingStart = Math.max(0, m.index - 6);
        const before = line.substring(surroundingStart, m.index);
        if (before.includes("var(--")) continue;

        // Avoid matching the @theme definition itself
        if (line.includes("--color-")) continue;

        fileHits.push({
          line: lineNum,
          col: m.index + 1,
          alias,
          matchType: `tw class (${twClass})`,
          snippet: line.trim(),
        });
      }
    }
  }

  if (fileHits.length > 0) {
    const relPath = path.relative(ROOT, filePath).replace(/\\/g, "/");
    results.set(relPath, fileHits);
    totalHits += fileHits.length;
  }
}

// ──────────────────────────────────────────────
// Also scan globals.css utility/body sections
// (uses of semantic aliases outside their definition block)
// ──────────────────────────────────────────────
{
  const content = fs.readFileSync(GLOBALS_CSS, "utf-8");
  const lines = content.split("\n");
  const fileHits = [];

  // Mark definition line ranges to skip (lines 76-105 light, 182-207 dark, 317-331 @theme semantic)
  // We'll just skip lines that START with "  --" (variable definitions in :root / dark / @theme)
  const isDefinitionLine = (line) => {
    const trimmed = line.trim();
    return trimmed.startsWith("--") && trimmed.includes(":");
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    // Skip pure definition lines
    if (isDefinitionLine(line)) continue;
    // Skip comment lines
    if (line.trim().startsWith("/*") || line.trim().startsWith("*") || line.trim().startsWith("//")) continue;

    let m;
    varPattern.lastIndex = 0;
    while ((m = varPattern.exec(line)) !== null) {
      fileHits.push({
        line: lineNum,
        col: m.index + 1,
        alias: m[1],
        matchType: "var() [in globals.css utilities/body]",
        snippet: line.trim(),
      });
    }
  }

  if (fileHits.length > 0) {
    const relPath = "src/app/globals.css (utility/body usage)";
    results.set(relPath, fileHits);
    totalHits += fileHits.length;
  }
}

// ──────────────────────────────────────────────
// Generate Markdown
// ──────────────────────────────────────────────
const aliasSummary = new Map();
for (const [, hits] of results) {
  for (const h of hits) {
    aliasSummary.set(h.alias, (aliasSummary.get(h.alias) || 0) + 1);
  }
}

let md = `# Uso de Semantic Aliases en el Código\n\n`;
md += `> Generado automáticamente — ${new Date().toISOString().slice(0, 10)}\n\n`;
md += `## Resumen\n\n`;
md += `| Métrica | Valor |\n|---|---|\n`;
md += `| Archivos afectados | ${results.size} |\n`;
md += `| Total de usos | ${totalHits} |\n\n`;

md += `## Tabla de Equivalencias (Alias → Core Token)\n\n`;
md += `| Semantic Alias | Core Token Equivalente | Usos | Clase Tailwind Core |\n`;
md += `|---|---|---|---|\n`;

const sortedAliases = [...aliasSummary.entries()].sort((a, b) => b[1] - a[1]);
for (const [alias, count] of sortedAliases) {
  const info = ALIAS_MAP[alias];
  const coreTw = info.core.startsWith("(") ? "—" : `bg-${info.core} / text-${info.core}`;
  md += `| \`--${alias}\` | \`--${info.core}\` (${info.note}) | ${count} | \`${coreTw}\` |\n`;
}

// Add aliases that exist but have 0 uses
for (const alias of aliasNames) {
  if (!aliasSummary.has(alias)) {
    const info = ALIAS_MAP[alias];
    const coreTw = info.core.startsWith("(") ? "—" : `bg-${info.core} / text-${info.core}`;
    md += `| \`--${alias}\` | \`--${info.core}\` (${info.note}) | 0 | \`${coreTw}\` |\n`;
  }
}

md += `\n---\n\n## Detalle por Archivo\n\n`;

const sortedFiles = [...results.entries()].sort((a, b) => a[0].localeCompare(b[0]));

for (const [filePath, hits] of sortedFiles) {
  md += `### 📄 \`${filePath}\`\n\n`;
  md += `| Línea | Alias | Tipo | Código |\n`;
  md += `|---|---|---|---|\n`;
  for (const h of hits) {
    const escapedSnippet = h.snippet
      .replace(/\|/g, "\\|")
      .replace(/`/g, "\\`")
      .substring(0, 120);
    md += `| L${h.line} | \`--${h.alias}\` | ${h.matchType} | \`${escapedSnippet}\` |\n`;
  }
  md += `\n`;
}

md += `---\n\n## Siguiente Paso\n\n`;
md += `1. **Eliminar** el bloque \`COLORES (Mapeo a Variables CSS para Tailwind)\` del \`@theme\` en globals.css\n`;
md += `2. **Crear nuevos tokens** \`--color-*\` en \`@theme\` basados directamente en los core tokens (no en los alias semánticos)\n`;
md += `3. **Migrar** cada uso listado arriba al token core correcto\n`;
md += `4. **Eliminar** el bloque \`SEMANTIC ALIASES — Backward-compat layer\` una vez migrado todo\n`;

// Write
const outPath = path.join(ROOT, "SEMANTIC_ALIASES_USAGE.md");
fs.writeFileSync(outPath, md, "utf-8");
console.log(`\n✅ Reporte generado: ${outPath}`);
console.log(`   Archivos afectados: ${results.size}`);
console.log(`   Total de usos: ${totalHits}`);
console.log(`\n📊 Top aliases más usados:`);
for (const [alias, count] of sortedAliases.slice(0, 10)) {
  console.log(`   --${alias}: ${count} usos`);
}
