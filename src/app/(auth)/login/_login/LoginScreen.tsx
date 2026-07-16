'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

import { useLoginScreenLogic } from './LoginScreen.logic';
import {
    brandEnter, formPanelEnter, titleEnter, formEnter,
} from './LoginScreen.animation';
import './LoginScreen.styles.css';

export function LoginScreen() {
    const exitOverlayRef = React.useRef<HTMLDivElement>(null);
    const [companyInfo, setCompanyInfo] = useState<{ phone?: string; email?: string; address?: string } | null>(null);

    useEffect(() => {
        fetch('/api/company/public')
            .then(res => res.json())
            .then(data => {
                if (data?.company) {
                    setCompanyInfo(data.company);
                }
            })
            .catch(() => {});
    }, []);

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
            {/* White Navbar */}
            <header className="login-navbar">
                <div className="login-navbar__container">
                    <Image
                        src="/images/neo-cargo-logo.svg"
                        alt="Neo Cargo"
                        width={180}
                        height={40}
                        className="login-navbar__logo"
                        priority
                    />
                </div>
            </header>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="login-gate"
            >
                {/* ── Left Panel: Brand Text & Image ── */}
                <motion.div className="login-gate__brand" {...brandEnter}>
                    <div className="login-gate__brand-content">
                        <div className="login-gate__brand-text-wrap">
                            <h2 className="login-gate__brand-title">
                                TRANSPORTAMOS TU CARGA <br />
                                <span className="login-gate__brand-title--highlight">CUIDAMOS TU CONFIANZA</span>
                            </h2>
                            <div className="login-gate__brand-badge">
                                <ShieldCheck size={18} className="login-gate__brand-badge-icon" />
                                <span className="login-gate__brand-badge-text">Tu carga segura es nuestro compromiso</span>
                            </div>
                        </div>

                        <div className="login-gate__image-container">
                            <Image
                                src="/images/login_image.png"
                                alt="Neo Cargo Trucks"
                                width={1000}
                                height={580}
                                className="login-gate__brand-image"
                                priority
                            />
                        </div>
                    </div>
                </motion.div>

                {/* ── Right Panel: Login Form ── */}
                <motion.div className="login-gate__form-panel" {...formPanelEnter}>
                    <div className="login-gate__card">
                        <motion.div {...titleEnter} className="login-gate__card-header">
                            <ShieldCheck size={32} className="login-gate__card-header-icon" />
                            <h1 className="login-gate__card-title">
                                Acceso <span className="text-primary">Seguro</span>
                            </h1>
                        </motion.div>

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
                    </div>
                </motion.div>
            </motion.div>

            {/* Exit Overlay (Black) */}
            <div
                ref={exitOverlayRef}
                className="fixed inset-0 bg-black z-100 pointer-events-none"
                style={{ opacity: 0, display: 'none' }}
            />

            {/* Blue Footer */}
            {companyInfo && (companyInfo.phone?.trim() || companyInfo.email?.trim() || companyInfo.address?.trim()) ? (
                <footer className="login-footer">
                    <div className="login-footer__container">
                        {companyInfo.phone?.trim() && (
                            <div className="login-footer__item">
                                <Phone size={18} className="login-footer__icon" />
                                <span className="login-footer__text">{companyInfo.phone.trim()}</span>
                            </div>
                        )}
                        {companyInfo.email?.trim() && (
                            <div className="login-footer__item">
                                <Mail size={18} className="login-footer__icon" />
                                <span className="login-footer__text">{companyInfo.email.trim()}</span>
                            </div>
                        )}
                        {companyInfo.address?.trim() && (
                            <div className="login-footer__item">
                                <MapPin size={18} className="login-footer__icon" />
                                <span className="login-footer__text">{companyInfo.address.trim()}</span>
                            </div>
                        )}
                    </div>
                </footer>
            ) : null}
        </div>
    );
}
