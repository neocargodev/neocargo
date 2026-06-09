'use client';

import React from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';
import Lottie from 'lottie-react';
import logoAnimation from '../../../../../public/videos/mac-estudios-logo.json';
import { GlassPanel } from '@/components/ui/glass-panel/GlassPanel';
import { useLoginScreenLogic } from './LoginScreen.logic';
import {
    brandEnter, formPanelEnter, titleEnter, formEnter,
} from './LoginScreen.animation';
import './LoginScreen.styles.css';

export function LoginScreen() {
    const exitOverlayRef = React.useRef<HTMLDivElement>(null);

    const {
        state,
        handleEmailChange,
        handlePasswordChange,
        toggleShowPassword,
        handleLogin,
        handleGoogleLogin,
    } = useLoginScreenLogic({
        onBeforeRedirect: async () => {
            if (exitOverlayRef.current) {
                exitOverlayRef.current.style.display = 'block';
                const gsap = (await import('gsap')).default;
                await gsap.to(exitOverlayRef.current, {
                    opacity: 1,
                    duration: 1.2,
                    ease: 'power2.inOut',
                });
            }
        },
    });

    return (
        <div className="login-root">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="login-gate"
            >
                {/* ── Background Video ── */}
                <div className="login-gate__video-wrap">
                    <video autoPlay loop muted playsInline className="login-gate__video-bg">
                        <source
                            src="/videos/abstract-background-of-smoke-moving-around-in-dark-2026-01-28-04-07-03-utc.mp4"
                            type="video/mp4"
                        />
                    </video>
                    <div className="login-gate__video-overlay" />
                </div>

                {/* ── Left Panel: Lottie Logo ── */}
                <motion.div className="login-gate__brand" {...brandEnter}>
                    <div className="login-gate__lottie-wrap">
                        <Lottie
                            animationData={logoAnimation}
                            loop
                            className="login-gate__lottie"
                        />
                    </div>
                </motion.div>

                {/* ── Right Panel: Login Form ── */}
                <motion.div className="login-gate__form-panel" {...formPanelEnter}>
                    <GlassPanel className="login-gate__card">
                        <motion.h1 {...titleEnter} className="login-gate__title">
                            Accede a tu cuenta
                        </motion.h1>

                        <motion.form
                            {...formEnter}
                            onSubmit={handleLogin}
                            className="login-gate__form"
                        >
                            {/* Email */}
                            <div className="login-gate__input-wrap">
                                <input
                                    type="email"
                                    placeholder="Ingresa tu correo electrónico"
                                    className="login-gate__input"
                                    value={state.email}
                                    onChange={(e) => handleEmailChange(e.target.value)}
                                    disabled={state.isLoading}
                                />
                            </div>

                            {/* Password */}
                            <div className="login-gate__input-wrap">
                                <input
                                    type={state.showPassword ? 'text' : 'password'}
                                    placeholder="Ingresa tu contraseña"
                                    className="login-gate__input"
                                    value={state.password}
                                    onChange={(e) => handlePasswordChange(e.target.value)}
                                    disabled={state.isLoading}
                                />
                                <button
                                    type="button"
                                    className="login-gate__toggle"
                                    onClick={toggleShowPassword}
                                    tabIndex={-1}
                                    aria-label={state.showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                >
                                    {state.showPassword
                                        ? <EyeOff size={18} strokeWidth={1.5} />
                                        : <Eye size={18} strokeWidth={1.5} />}
                                </button>
                            </div>

                            {/* Forgot password */}
                            <div className="login-gate__options">
                                <a href="#" className="login-gate__forgot">
                                    ¿Olvidaste tu contraseña?
                                </a>
                            </div>

                            {/* Error */}
                            <AnimatePresence>
                                {state.error && (
                                    <motion.p
                                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                        animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                        className="login-gate__error"
                                    >
                                        {state.error}
                                    </motion.p>
                                )}
                            </AnimatePresence>

                            {/* Submit */}
                            <div className="login-gate__actions">
                                <button
                                    type="submit"
                                    className="login-gate__submit"
                                    disabled={state.isLoading}
                                >
                                    <span className="login-gate__submit-text">
                                        {state.isLoading ? 'Enviando...' : 'Iniciar sesión'}
                                    </span>
                                    <div className="login-gate__submit-bg" />
                                </button>

                                {/* Google */}
                                <button
                                    type="button"
                                    onClick={handleGoogleLogin}
                                    className="login-gate__social"
                                    disabled={state.isLoading}
                                >
                                    <Image
                                        src="/images/g_google.svg"
                                        alt="Google"
                                        width={18}
                                        height={18}
                                    />
                                    Inicia sesión con Google
                                </button>
                            </div>
                        </motion.form>
                    </GlassPanel>
                </motion.div>
            </motion.div>

            {/* Exit Overlay (Black) */}
            <div
                ref={exitOverlayRef}
                className="fixed inset-0 bg-black z-100 pointer-events-none"
                style={{ opacity: 0, display: 'none' }}
            />
        </div>
    );
}
