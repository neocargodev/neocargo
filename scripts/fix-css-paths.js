/**
 * fix-css-paths.js
 * 
 * Fixes @reference paths in CSS files after moving app/ from root into src/app/.
 * Each reference to app/globals.css needs one fewer "../" level because
 * app/ is now a sibling inside src/ instead of being at the project root.
 * 
 * Example:
 *   BEFORE (app/ at root):   @reference "../../../../../app/globals.css";
 *   AFTER  (app/ in src/):   @reference "../../../../app/globals.css";
 */

const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src');
let filesFixed = 0;
let filesSkipped = 0;

function findCssFiles(dir) {
    const results = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== 'app') {
            results.push(...findCssFiles(fullPath));
        } else if (entry.isFile() && entry.name.endsWith('.css')) {
            results.push(fullPath);
        }
    }
    return results;
}

function fixPaths(filePath) {
    let content = fs.readFileSync(filePath, 'utf-8');

    // Match patterns like @reference "../../app/globals.css" or @reference '../../../app/globals.css'
    const regex = /(@reference\s+["'])((?:\.\.\/)+)(app\/globals\.css["'];?)/g;

    if (!regex.test(content)) {
        return false; // No matches, skip
    }

    // Reset regex
    regex.lastIndex = 0;

    const newContent = content.replace(regex, (match, prefix, dotdots, suffix) => {
        // Count how many ../ there are
        const count = (dotdots.match(/\.\.\//g) || []).length;

        if (count <= 1) {
            console.log(`  ⚠️  WARNING: ${path.relative(srcDir, filePath)} — only ${count} "../", cannot reduce further. Skipping.`);
            return match;
        }

        // Remove one ../ level
        const newDotDots = '../'.repeat(count - 1);
        const result = `${prefix}${newDotDots}${suffix}`;

        console.log(`  ✅ ${'../'.repeat(count)}app/globals.css  →  ${newDotDots}app/globals.css`);
        return result;
    });

    fs.writeFileSync(filePath, newContent, 'utf-8');
    return true;
}

// Main
console.log('🔧 Fixing CSS @reference paths...\n');
console.log(`   Source directory: ${srcDir}\n`);

const cssFiles = findCssFiles(srcDir);
console.log(`   Found ${cssFiles.length} CSS files to check.\n`);

for (const file of cssFiles) {
    const relativePath = path.relative(srcDir, file);
    const wasFixed = fixPaths(file);

    if (wasFixed) {
        console.log(`   📝 Fixed: ${relativePath}`);
        filesFixed++;
    } else {
        filesSkipped++;
    }
}

console.log(`\n✨ Done! ${filesFixed} files fixed, ${filesSkipped} files skipped (no changes needed).`);
