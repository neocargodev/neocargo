'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { SunMedium, Moon } from 'lucide-react';
import { useTheme } from '@/components/ui/theme-provider/ThemeProvider';
import { cn } from '@/lib/utils/cn';
import './EnviosHeader.styles.css';

export function EnviosHeader() {
    const { theme, setTheme } = useTheme();

    return (
        <header className="envios-header">
            <div className="envios-header__inner">
                {/* Brand Logo */}
                <Link href="/notas-envio" className="envios-header__logo-link">
                    <Image
                        src="/images/neo-cargo-logo.png"
                        alt="Neo Cargo"
                        width={130}
                        height={38}
                        className="envios-header__logo"
                        priority
                    />
                </Link>

                {/* Theme Switcher Only */}
                <div className="envios-header__theme-toggle">
                    <button
                        type="button"
                        className={cn(
                            "envios-theme-btn",
                            theme === 'light' ? "text-label-primary" : "text-label-tertiary"
                        )}
                        onClick={() => setTheme('light')}
                        aria-label="Tema claro"
                    >
                        <SunMedium size={16} />
                        {theme === 'light' && (
                            <motion.div
                                layoutId="envios-header-theme-pill"
                                className="envios-theme-active-pill"
                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                            />
                        )}
                    </button>
                    <button
                        type="button"
                        className={cn(
                            "envios-theme-btn",
                            theme === 'dark' ? "text-label-primary" : "text-label-tertiary"
                        )}
                        onClick={() => setTheme('dark')}
                        aria-label="Tema oscuro"
                    >
                        <Moon size={16} />
                        {theme === 'dark' && (
                            <motion.div
                                layoutId="envios-header-theme-pill"
                                className="envios-theme-active-pill"
                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                            />
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
