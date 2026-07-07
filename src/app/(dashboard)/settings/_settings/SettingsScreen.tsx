'use client';

import { Save, Plus, Trash2 } from 'lucide-react';
import { SearchableSelect } from '@/components/ui/select/SearchableSelect/SearchableSelect';
import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { useSettingsScreen } from './SettingsScreen.logic';
import './SettingsScreen.styles.css';

// Secciones eliminadas de TABS ya que ahora usamos layout Bento Grid


export function SettingsScreen() {
    const {
        company,
        updateCompanyField,
        taxes,
        toggleTax,
        updateTaxRate,
        addTax,
        deleteTax,
        updateTaxName,
        terms,
        updateTerms,
        saveCurrentSettings,
        isSaving,
    } = useSettingsScreen();

    const handleSave = async () => {
        await saveCurrentSettings();
    };

    return (
        <div className="settings-screen">
            <main className="settings-main">
                <section className="settings-content-wrap">
                    <header className="settings-header">
                        <h1 className="settings-title">Configuración</h1>
                        <p className="settings-subtitle">Gestiona la identidad de tu empresa, impuestos y términos legales.</p>
                    </header>

                    <div className="settings-bento-grid">
                        {/* ── Columna 1: Empresa ── */}
                        <div className="settings-card settings-card--empresa">
                            <div className="settings-card-header">
                                <h3 className="settings-section-title">Datos de la empresa</h3>
                            </div>
                            <div className="settings-card-body">
                                <div className="settings-field">
                                    <label htmlFor="company-name">Nombre Comercial</label>
                                    <input
                                        id="company-name"
                                        type="text"
                                        placeholder="Ej: Mac Estudios"
                                        value={company.name}
                                        onChange={(e) => updateCompanyField('name', e.target.value)}
                                    />
                                </div>

                                <div className="settings-field">
                                    <label htmlFor="company-currency">Moneda por defecto</label>
                                    <SearchableSelect
                                        value={company.defaultCurrency}
                                        onChange={(value) => updateCompanyField('defaultCurrency', value)}
                                        options={[
                                            { value: 'GTQ', label: 'GTQ - Quetzal (Guatemala)' },
                                            { value: 'USD', label: 'USD - Dólar (USA)' }
                                        ]}
                                    />
                                </div>

                                <div className="settings-field">
                                    <label htmlFor="company-address">Dirección Física</label>
                                    <input
                                        id="company-address"
                                        type="text"
                                        placeholder="8 calle 12-34 zona 10..."
                                        value={company.address}
                                        onChange={(e) => updateCompanyField('address', e.target.value)}
                                    />
                                </div>

                                <div className="grid-2-cols">
                                    <div className="settings-field">
                                        <label htmlFor="company-phone">Teléfono</label>
                                        <input
                                            id="company-phone"
                                            type="text"
                                            placeholder="+502 0000 0000"
                                            value={company.phone}
                                            onChange={(e) => updateCompanyField('phone', e.target.value)}
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label htmlFor="company-email">Email</label>
                                        <input
                                            id="company-email"
                                            type="email"
                                            placeholder="info@empresa.com"
                                            value={company.email}
                                            onChange={(e) => updateCompanyField('email', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── Columna 2: Impuestos y Términos ── */}
                        <div className="settings-bento-column">
                            {/* Impuestos */}
                            <div className="settings-card settings-card--impuestos">
                                <div className="settings-card-header">
                                    <h3 className="settings-section-title">Impuestos por defecto</h3>
                                    <p className="settings-card-desc">Aplicados automáticamente a nuevas cotizaciones.</p>
                                </div>
                                <div className="settings-card-body">
                                    <div className="settings-taxes-list">
                                        {taxes
                                            .filter((t) => t.type === 'percentage')
                                            .map((tax) => {
                                                const isIva = tax.name.trim().toUpperCase() === 'IVA';
                                                return (
                                                    <div key={tax.id} className={`settings-tax-row ${!tax.active ? 'is-disabled' : ''}`}>
                                                        <div className="settings-tax-main">
                                                            <label className="settings-toggle">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={tax.active}
                                                                    onChange={() => toggleTax(tax.id)}
                                                                />
                                                                <span className="settings-toggle-slider"></span>
                                                            </label>
                                                            {isIva ? (
                                                                <span className="settings-tax-name">{tax.name}</span>
                                                            ) : (
                                                                <input
                                                                    type="text"
                                                                    className="settings-tax-name-input"
                                                                    value={tax.name}
                                                                    onChange={(e) => updateTaxName(tax.id, e.target.value)}
                                                                    placeholder="Nombre del impuesto"
                                                                />
                                                            )}
                                                        </div>
                                                        <div className="settings-tax-controls">
                                                            <div className="settings-tax-input-group">
                                                                <input
                                                                    type="number"
                                                                    className="settings-tax-rate"
                                                                    value={tax.rate}
                                                                    disabled={!tax.active}
                                                                    onChange={(e) => updateTaxRate(tax.id, parseFloat(e.target.value) || 0)}
                                                                />
                                                                <span className="settings-tax-unit">%</span>
                                                            </div>
                                                            {!isIva && (
                                                                <IconButton
                                                                    icon={Trash2}
                                                                    variant="danger"
                                                                    title="Eliminar impuesto"
                                                                    onClick={() => deleteTax(tax.id)}
                                                                    className="settings-tax-delete-btn"
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        
                                        <div className="settings-add-tax-container">
                                            <button
                                                type="button"
                                                className="settings-add-tax-btn"
                                                onClick={addTax}
                                                title="Agregar impuesto"
                                            >
                                                <Plus size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Términos */}
                            <div className="settings-card settings-card--terminos">
                                <div className="settings-card-header">
                                    <h3 className="settings-section-title">Términos y Condiciones</h3>
                                    <p className="settings-card-desc">Este texto aparecerá al pie de cada documento.</p>
                                </div>
                                <div className="settings-card-body">
                                    <div className="settings-field no-margin">
                                        <textarea
                                            className="settings-textarea"
                                            rows={8}
                                            value={terms.content}
                                            onChange={(e) => updateTerms(e.target.value)}
                                            placeholder="Escribe los términos legales, políticas de pago, validez de la oferta..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="settings-footer-actions">
                        <button className="btn-save-settings" onClick={handleSave} disabled={isSaving}>
                            {isSaving ? (
                                <span className="settings-loader"></span>
                            ) : (
                                <Save size={18} />
                            )}
                            {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
}
