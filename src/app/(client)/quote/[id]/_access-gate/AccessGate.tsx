'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Lock, Eye, EyeOff, FileText } from 'lucide-react';
import Lottie from 'lottie-react';
import logoAnimation from '../../../../../../public/videos/mac-estudios-logo.json';
import { GlassPanel } from '@/components/ui/glass-panel/GlassPanel';
import { useAccessGate } from './AccessGate.logic';
import {
    brandEnter, formPanelEnter, iconEnter, titleEnter, descEnter, formEnter,
} from './AccessGate.animations';
import type { AccessGateProps } from './AccessGate.types';
import './AccessGate.styles.css';

export const AccessGate = ({ onVerify, isLoading, error, requiresPassword = true }: AccessGateProps) => {
    const { code, setCode, showCode, toggleShowCode, inputRef, handleSubmit } = useAccessGate();

    const handlePasswordlessSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onVerify('');
    };

    return (
        <div className="cq-root">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="cq-gate"
            >
                {/* ── Background Video ── */}
                <div className="cq-gate__video-wrap">
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="none"
                        className="cq-gate__video-bg"
                    >
                        <source src="/videos/abstract-background-of-smoke-moving-around-in-dark-2026-01-28-04-07-03-utc.mp4" type="video/mp4" />
                    </video>
                    <div className="cq-gate__video-overlay" />
                </div>

                {/* ── Left Panel: Brand / Lottie ── */}
                <motion.div
                    className="cq-gate__brand"
                    {...brandEnter}
                >
                    <div className="cq-gate__lottie-wrap">
                        <Lottie
                            animationData={logoAnimation}
                            loop={true}
                            className="cq-gate__lottie"
                        />
                    </div>
                </motion.div>

                {/* ── Right Panel: Login Form ── */}
                <motion.div
                    className="cq-gate__form-panel"
                    {...formPanelEnter}
                >
                    <GlassPanel className="cq-gate__card">
                        <motion.div {...iconEnter} className="cq-gate__icon">
                            {requiresPassword
                                ? <Lock size={24} strokeWidth={1.5} />
                                : <FileText size={24} strokeWidth={1.5} />
                            }
                        </motion.div>

                        <motion.h1 {...titleEnter} className="cq-gate__title">
                            {requiresPassword ? 'Acceso seguro' : 'Tu cotización está lista'}
                        </motion.h1>

                        <motion.p {...descEnter} className="cq-gate__desc">
                            {requiresPassword
                                ? 'Ingresa tu código para ver los detalles de la cotización.'
                                : 'Haz clic para ver los detalles de tu propuesta.'
                            }
                        </motion.p>

                        <motion.form
                            {...formEnter}
                            onSubmit={requiresPassword ? (e) => handleSubmit(e, onVerify) : handlePasswordlessSubmit}
                            className="cq-gate__form"
                        >
                            {requiresPassword && (
                                <div className={`cq-gate__input-wrap ${error ? 'cq-gate__input-wrap--error' : ''}`}>
                                    <input
                                        ref={inputRef}
                                        type={showCode ? 'text' : 'password'}
                                        className="cq-gate__input"
                                        placeholder="Ingresa el código"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        maxLength={8}
                                        spellCheck={false}
                                        autoComplete="off"
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        className="cq-gate__toggle"
                                        onClick={toggleShowCode}
                                        tabIndex={-1}
                                    >
                                        {showCode ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                                    </button>
                                </div>
                            )}
                            <AnimatePresence>
                                {error && (
                                    <motion.p
                                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                        animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                        className="cq-gate__error"
                                    >
                                        {error}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                            <button
                                type="submit"
                                className="cq-gate__submit"
                                disabled={isLoading || (requiresPassword && !code.trim())}
                            >
                                <span className="cq-gate__submit-text">
                                    {isLoading
                                        ? (requiresPassword ? 'Verificando...' : 'Cargando...')
                                        : (requiresPassword ? 'Desbloquear cotización' : 'Ver Cotización')
                                    }
                                </span>
                                <div className="cq-gate__submit-bg" />
                            </button>
                        </motion.form>
                    </GlassPanel>
                </motion.div>
            </motion.div>
        </div>
    );
};
