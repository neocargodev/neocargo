import { resolve } from 'node:path';
import { existsSync } from 'node:fs';

async function main() {
    console.log('🔄 Importing sharp...');
    const sharp = (await import('sharp')).default;

    const inputPath = resolve('public/images/neo-cargo-logo.svg');
    const outputPath = resolve('public/images/neo-cargo-logo.png');

    console.log(`📂 Input path: ${inputPath}`);
    console.log(`📂 Output path: ${outputPath}`);

    if (!existsSync(inputPath)) {
        console.error(`❌ Input SVG logo not found at ${inputPath}`);
        process.exit(1);
    }

    console.log('🎨 Converting SVG to PNG...');
    await sharp(inputPath)
        .png()
        .toFile(outputPath);

    console.log('✅ Conversion completed successfully! Logo saved at public/images/neo-cargo-logo.png');
}

main().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
});
