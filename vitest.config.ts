import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        setupFiles: ['./tests/setup.ts'],
        globals: true,
        css: true,
        include: ['tests/**/*.{test,spec}.{ts,tsx}'],
        exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**', '.next/**'],
        coverage: {
            provider: 'v8',
            // Track coverage for tested modules only.
            // Expand these paths as new tests are written.
            include: [
                'src/app/api/**/route.ts',
                'src/app/api/**/_shared/**/*.ts',
                'src/lib/utils/**/*.ts',
                'src/lib/constants/**/*.ts',
                'src/lib/rateLimit.ts',
                'src/hooks/useIsMobile.ts',
                'src/hooks/useSupabase.ts',
                'src/hooks/useImageCompressor.ts',
                'src/hooks/useAvatarUpload.ts',
                'src/features/dashboard/dashboard.processors.ts',
                'src/features/dashboard/dashboard.utils.ts',
                'src/stores/quote-editor.store.ts',
                'src/components/ui/**/*.{ts,tsx}',
            ],
            thresholds: {
                statements: 40,
                branches: 35,
                functions: 30,
                lines: 40,
            },
        },
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
});
