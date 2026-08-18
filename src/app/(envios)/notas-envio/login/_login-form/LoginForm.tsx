'use client';

import React from 'react';
import Image from 'next/image';
import { ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { GlassPanel } from '@/components/ui/glass-panel/GlassPanel';
import { FormField } from '@/components/ui/form-field/FormField';
import { useLoginFormLogic } from './LoginForm.logic';
import './LoginForm.styles.css';

export function LoginForm() {
    const {
        state,
        handleEmailChange,
        handlePasswordChange,
        toggleShowPassword,
        handleLogin,
    } = useLoginFormLogic();

    return (
        <div className="envios-login-container">
            <header className="envios-login-header">
                <Image
                    src="/images/neo-cargo-logo.png"
                    alt="Neo Cargo"
                    width={160}
                    height={48}
                    className="envios-login-logo"
                    priority
                />
            </header>

            <main className="envios-login-main">
                <GlassPanel className="envios-login-card">
                    <div className="envios-login-card-header">
                        <ShieldCheck size={28} className="envios-login-icon" />
                        <h1 className="envios-login-title">acceso seguro</h1>
                        <p className="envios-login-subtitle">ingresa tus credenciales para crear notas de envío</p>
                    </div>

                    <form onSubmit={handleLogin} className="envios-login-form">
                        <FormField
                            label="correo electrónico"
                            type="email"
                            placeholder="ejemplo@transneocargo.com"
                            value={state.email}
                            onChange={(e) => handleEmailChange(e.target.value)}
                            disabled={state.isLoading}
                            required
                        />

                        <div className="password-field-wrapper">
                            <FormField
                                label="contraseña"
                                type={state.showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={state.password}
                                onChange={(e) => handlePasswordChange(e.target.value)}
                                disabled={state.isLoading}
                                required
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={toggleShowPassword}
                                tabIndex={-1}
                                aria-label={state.showPassword ? 'ocultar contraseña' : 'mostrar contraseña'}
                            >
                                {state.showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>

                        {state.error && (
                            <div className="envios-login-error">
                                <AlertCircle size={16} />
                                <span>{state.error.toLowerCase()}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="envios-login-submit-btn"
                            disabled={state.isLoading}
                        >
                            <span>{state.isLoading ? 'iniciando sesión...' : 'iniciar sesión'}</span>
                        </button>
                    </form>
                </GlassPanel>
            </main>
        </div>
    );
}
