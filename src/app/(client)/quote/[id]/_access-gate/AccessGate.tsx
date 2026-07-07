'use client';

import React from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

import { useAccessGate } from './AccessGate.logic';
import {
    brandEnter, formPanelEnter, titleEnter, formEnter,
} from './AccessGate.animations';
import type { AccessGateProps } from './AccessGate.types';
import './AccessGate.styles.css';

export const AccessGate = ({ onVerify, isLoading, error, requiresPassword = true, companyInfo }: AccessGateProps) => {
    const { code, setCode, showCode, toggleShowCode, inputRef, handleSubmit } = useAccessGate();

    const handlePasswordlessSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onVerify('');
    };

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
                                width={550}
                                height={320}
                                className="login-gate__brand-image"
                                priority
                            />
                        </div>
                    </div>
                </motion.div>

                {/* ── Right Panel: Login Form ── */}
                <motion.div className="login-gate__form-panel" {...formPanelEnter} data-theme="light">
                    <div className="login-gate__card">
                        <motion.div {...titleEnter} className="login-gate__card-header">
                            <ShieldCheck size={32} className="login-gate__card-header-icon" />
                            <h1 className="login-gate__card-title">
                                Acceso <span className="text-primary">Seguro</span>
                            </h1>
                        </motion.div>

                        <motion.form
                            {...formEnter}
                            onSubmit={requiresPassword ? (e) => handleSubmit(e, onVerify) : handlePasswordlessSubmit}
                            className="login-gate__form"
                        >
                            {requiresPassword ? (
                                <>
                                    <p className="login-gate__desc-text">
                                        Ingresa tu código para ver los detalles de la cotización.
                                    </p>
                                    {/* Code Input */}
                                    <div className="login-gate__input-wrap">
                                        <input
                                            ref={inputRef}
                                            type={showCode ? 'text' : 'password'}
                                            placeholder="Ingresa el código"
                                            className="login-gate__input"
                                            value={code}
                                            onChange={(e) => setCode(e.target.value)}
                                            maxLength={8}
                                            spellCheck={false}
                                            autoComplete="off"
                                            disabled={isLoading}
                                        />
                                        <button
                                            type="button"
                                            className="login-gate__toggle"
                                            onClick={toggleShowCode}
                                            tabIndex={-1}
                                            aria-label={showCode ? 'Ocultar código' : 'Mostrar código'}
                                        >
                                            {showCode
                                                ? <EyeOff size={18} strokeWidth={1.5} />
                                                : <Eye size={18} strokeWidth={1.5} />}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <p className="login-gate__desc-text">
                                    Haz clic para ver los detalles de tu propuesta.
                                </p>
                            )}

                            {/* Error */}
                            <AnimatePresence>
                                {error && (
                                    <motion.p
                                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                        animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                        className="login-gate__error"
                                    >
                                        {error}
                                    </motion.p>
                                )}
                            </AnimatePresence>

                            {/* Submit */}
                            <div className="login-gate__actions">
                                <button
                                    type="submit"
                                    className="login-gate__submit"
                                    disabled={isLoading || (requiresPassword && !code.trim())}
                                >
                                    <span className="login-gate__submit-text">
                                        {isLoading
                                            ? (requiresPassword ? 'Verificando...' : 'Cargando...')
                                            : (requiresPassword ? 'Desbloquear cotización' : 'Ver Cotización')
                                        }
                                    </span>
                                    <div className="login-gate__submit-bg" />
                                </button>
                            </div>
                        </motion.form>
                    </div>
                </motion.div>
            </motion.div>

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
};
