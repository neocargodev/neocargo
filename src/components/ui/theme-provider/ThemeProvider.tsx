'use client';

import { createContext, useContext } from 'react';
import { useThemeProviderLogic } from './ThemeProvider.logic';
import { ThemeContextType, ThemeProviderProps } from './ThemeProvider.types';
import './ThemeProvider.styles.css';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: ThemeProviderProps) {
    const { theme, toggleTheme, setTheme, mounted } = useThemeProviderLogic();

    // Prevent hydration mismatch by using 'light' default until mounted
    // but ALWAYS provide the context so children can render

    // Optional: if you want to prevent children rendering until hydration
    // if (!mounted) return <div style={{ visibility: 'hidden' }}>{children}</div>;

    // Current fix: Render provider always. 
    // The theme value will be 'light' initially on server/first client render
    // then update to 'dark' if needed after mount.

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
            {/* To avoid flash of unstyled content (FOUC) or hydration mismatch if children depend on theme, 
                we could technically suppress children, but that kills SEO and LCP. 
                Better to render. For this specific error, we must have the provider. */}
            {mounted ? children : <div style={{ visibility: 'hidden' }}>{children}</div>}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
