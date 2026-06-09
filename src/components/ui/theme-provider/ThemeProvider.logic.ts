import { useEffect, useCallback, useSyncExternalStore } from 'react';
import { Theme } from './ThemeProvider.types';

/** Always start with 'dark' so SSR and client hydration match. */
const SERVER_DEFAULT: Theme = 'dark';

/* ── Tiny external store backed by localStorage ────────────── */
const themeListeners = new Set<() => void>();

function subscribeTheme(cb: () => void) {
    themeListeners.add(cb);
    return () => { themeListeners.delete(cb); };
}

function getThemeSnapshot(): Theme {
    const stored = localStorage.getItem('theme');
    return stored === 'light' || stored === 'dark' ? stored : SERVER_DEFAULT;
}

function getServerThemeSnapshot(): Theme {
    return SERVER_DEFAULT;
}

function writeTheme(value: Theme) {
    localStorage.setItem('theme', value);
    themeListeners.forEach(cb => cb());
}
/* ───────────────────────────────────────────────────────────── */

export const useThemeProviderLogic = () => {
    const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
    const mounted = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false,
    );

    // Apply theme to DOM
    useEffect(() => {
        if (!mounted) return;

        const root = document.documentElement;
        if (theme === 'dark') {
            root.setAttribute('data-theme', 'dark');
            root.classList.add('dark');
        } else {
            root.setAttribute('data-theme', 'light');
            root.classList.remove('dark');
        }
    }, [theme, mounted]);

    const toggleTheme = useCallback(() => {
        const current = getThemeSnapshot();
        writeTheme(current === 'light' ? 'dark' : 'light');
    }, []);

    const setTheme = useCallback((newTheme: Theme) => {
        writeTheme(newTheme);
    }, []);

    return {
        theme,
        toggleTheme,
        setTheme,
        mounted,
    };
};
