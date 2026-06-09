/**
 * One-time script to compress predefined avatar images.
 * 
 * Usage:
 *   npm install sharp --save-dev   (if not already installed)
 *   node scripts/compress-avatars.mjs
 * 
 * Reads PNGs from Downloads\avatars\, converts to 512×512 WebP,
 * and saves to public/avatars/avatar-{n}.webp
 */

import { readdir, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { existsSync } from 'node:fs';

const SOURCE_DIR = resolve(process.env.USERPROFILE || '', 'Downloads', 'avatars');
const OUTPUT_DIR = resolve(import.meta.dirname, '..', 'public', 'avatars');
const MAX_SIZE = 1024;
const QUALITY = 92;

async function main() {
    // Dynamically import sharp
    const sharp = (await import('sharp')).default;

    // Ensure output directory exists
    if (!existsSync(OUTPUT_DIR)) {
        await mkdir(OUTPUT_DIR, { recursive: true });
    }

    // Read source images
    const files = await readdir(SOURCE_DIR);
    const imageFiles = files
        .filter(f => /\.(png|jpe?g|webp)$/i.test(f))
        .sort();

    if (imageFiles.length === 0) {
        console.error('❌ No images found in', SOURCE_DIR);
        process.exit(1);
    }

    console.log(`\n📁 Source: ${SOURCE_DIR}`);
    console.log(`📂 Output: ${OUTPUT_DIR}`);
    console.log(`🖼  Found ${imageFiles.length} images\n`);

    for (let i = 0; i < imageFiles.length; i++) {
        const inputPath = join(SOURCE_DIR, imageFiles[i]);
        const outputName = `avatar-${i + 1}.webp`;
        const outputPath = join(OUTPUT_DIR, outputName);

        const result = await sharp(inputPath)
            .resize(MAX_SIZE, MAX_SIZE, {
                fit: 'cover',
                position: 'center',
            })
            .webp({ quality: QUALITY })
            .toFile(outputPath);

        const sizeKB = (result.size / 1024).toFixed(1);
        const status = result.size < 80 * 1024 ? '✅' : '⚠️';
        console.log(`${status} ${outputName} — ${sizeKB} KB (${result.width}×${result.height})`);
    }

    console.log('\n🎉 Done! Avatars saved to public/avatars/\n');
}

main().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
});
