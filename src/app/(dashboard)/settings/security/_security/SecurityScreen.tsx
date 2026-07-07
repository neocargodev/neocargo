'use client';

import { useSecurityScreen } from './SecurityScreen.logic';
import './SecurityScreen.styles.css';

export function SecurityScreen() {
    const {
        newPassword,
        setNewPassword,
        confirmPassword,
        setConfirmPassword,
        isUpdatingPassword,
        handleUpdatePassword,
    } = useSecurityScreen();

    return (
        <div className="security-screen">
            <main className="security-main">
                <section className="security-content-wrap">
                    <header className="security-header">
                        <h1 className="security-title">Seguridad</h1>
                        <p className="security-subtitle">Gestiona la seguridad de tu cuenta y cambia tu contraseña.</p>
                    </header>

                    <div className="security-layout-grid">
                        <div className="security-card">
                            <div className="security-card-header">
                                <h3 className="security-section-title">Cambiar contraseña</h3>
                                <p className="security-card-desc">Cambia tu contraseña de inicio de sesión de forma segura.</p>
                            </div>
                            <div className="security-card-body">
                                <div className="security-field">
                                    <label htmlFor="new-password">Nueva contraseña</label>
                                    <input
                                        id="new-password"
                                        type="password"
                                        placeholder="Mínimo 6 caracteres"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                    />
                                </div>
                                <div className="security-field">
                                    <label htmlFor="confirm-password">Confirmar contraseña</label>
                                    <input
                                        id="confirm-password"
                                        type="password"
                                        placeholder="Repite la nueva contraseña"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                    />
                                </div>
                                <div className="security-action-container">
                                    <button 
                                        type="button"
                                        className="btn-update-password-main" 
                                        onClick={handleUpdatePassword} 
                                        disabled={isUpdatingPassword}
                                    >
                                        {isUpdatingPassword ? 'Actualizando...' : 'Actualizar contraseña'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
