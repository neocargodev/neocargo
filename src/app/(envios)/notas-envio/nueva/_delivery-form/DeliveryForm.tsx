'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Plus, Trash2, Save, LogOut, SunMedium, Moon } from 'lucide-react';
import { useSupabase } from '@/hooks/useSupabase';
import { useTheme } from '@/components/ui/theme-provider/ThemeProvider';
import { FormField } from '@/components/ui/form-field/FormField';
import { HorizontalStepper } from '@/components/ui/horizontal-stepper/HorizontalStepper';
import { cn } from '@/lib/utils/cn';
import { SignaturePad } from './_signature-pad/SignaturePad';
import { SuccessModal } from './_success-modal/SuccessModal';
import { useDeliveryFormLogic } from './DeliveryForm.logic';
import './DeliveryForm.styles.css';

export function DeliveryForm() {
    const router = useRouter();
    const supabase = useSupabase();
    const { theme, setTheme } = useTheme();
    const {
        form,
        deliveryNumber,
        isSaving,
        isSuccessModalOpen,
        createdNote,
        updateField,
        updateItem,
        addItemRow,
        removeItemRow,
        handleSubmit,
        resetForm,
    } = useDeliveryFormLogic();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/notas-envio/login');
    };

    return (
        <div className="delivery-form-container">
            {/* Header / Responsive Dashboard-style Toolbar */}
            <header className="delivery-form-header">
                <div className="delivery-form-logo-wrap">
                    <Image
                        src="/images/neo-cargo-logo.png"
                        alt="Neo Cargo"
                        width={140}
                        height={40}
                        className="delivery-form-logo"
                        priority
                    />
                </div>

                <div className="delivery-form-toolbar-actions">
                    {/* Dark/Light Mode Switch */}
                    <div className="dashboard-theme-toggle">
                        <button
                            type="button"
                            className={cn(
                                "theme-toggle-btn",
                                theme === 'light' ? "text-label-primary" : "text-label-tertiary"
                            )}
                            onClick={() => setTheme('light')}
                            aria-label="Tema claro"
                        >
                            <SunMedium size={16} />
                            {theme === 'light' && (
                                <motion.div
                                    layoutId="envios-theme-pill"
                                    className="theme-toggle-active-pill"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                        </button>
                        <button
                            type="button"
                            className={cn(
                                "theme-toggle-btn",
                                theme === 'dark' ? "text-label-primary" : "text-label-tertiary"
                            )}
                            onClick={() => setTheme('dark')}
                            aria-label="Tema oscuro"
                        >
                            <Moon size={16} />
                            {theme === 'dark' && (
                                <motion.div
                                    layoutId="envios-theme-pill"
                                    className="theme-toggle-active-pill"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                        </button>
                    </div>

                    {/* Logout Button (Icon only) */}
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="delivery-form-icon-btn"
                        aria-label="Cerrar sesión"
                        title="Cerrar sesión"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </header>

            <main className="delivery-form-main">
                <form onSubmit={handleSubmit} className="delivery-form-card">
                    {/* Title and Top Fields */}
                    <div className="delivery-form-top-row">
                        <div className="delivery-form-title-wrap">
                            <h1 className="delivery-form-title">Nueva Nota de Envío</h1>
                            <p className="delivery-form-subtitle">Ingresa los datos del traslado de carga</p>
                        </div>
                        
                        <div className="delivery-form-meta-fields">
                            <div className="meta-box number-box">
                                <span className="meta-label">Número de envío</span>
                                <span className="meta-value">{deliveryNumber}</span>
                            </div>

                            <div className="meta-box date-box">
                                <label htmlFor="delivery-date" className="meta-label">Fecha</label>
                                <input
                                    id="delivery-date"
                                    type="date"
                                    className="date-input"
                                    value={form.date}
                                    onChange={(e) => updateField('date', e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Retiro vs Entrega Grid */}
                    <div className="delivery-address-grid">
                        {/* Datos de Retiro */}
                        <div className="address-section-card">
                            <h2 className="address-section-title">Datos de Retiro</h2>
                            <div className="address-fields">
                                <FormField
                                    label="Entrega"
                                    type="text"
                                    placeholder="Nombre del contacto de retiro"
                                    value={form.retiro_entrega}
                                    onChange={(e) => updateField('retiro_entrega', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="Teléfono"
                                    type="tel"
                                    placeholder="Teléfono de contacto"
                                    value={form.retiro_telefono}
                                    onChange={(e) => updateField('retiro_telefono', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="Dirección"
                                    type="text"
                                    placeholder="Dirección de retiro"
                                    value={form.retiro_direccion}
                                    onChange={(e) => updateField('retiro_direccion', e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Datos de Entrega */}
                        <div className="address-section-card">
                            <h2 className="address-section-title">Datos de Entrega</h2>
                            <div className="address-fields">
                                <FormField
                                    label="Entrega"
                                    type="text"
                                    placeholder="Nombre de quién recibe"
                                    value={form.entrega_entrega}
                                    onChange={(e) => updateField('entrega_entrega', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="Teléfono"
                                    type="tel"
                                    placeholder="Teléfono de contacto"
                                    value={form.entrega_telefono}
                                    onChange={(e) => updateField('entrega_telefono', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="Dirección"
                                    type="text"
                                    placeholder="Dirección de entrega"
                                    value={form.entrega_direccion}
                                    onChange={(e) => updateField('entrega_direccion', e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Datos de Unidad (Spans full width) */}
                    <div className="delivery-unit-card">
                        <FormField
                            label="Datos de Unidad"
                            type="text"
                            placeholder="Placas, tipo de cabezal, furgón o vehículo"
                            value={form.retiro_unidad}
                            onChange={(e) => updateField('retiro_unidad', e.target.value)}
                            required
                        />
                    </div>

                    {/* Table of Items */}
                    <div className="delivery-items-card">
                        <h2 className="address-section-title">Artículos de Envío</h2>
                        <div className="table-responsive">
                            <table className="items-table">
                                <thead>
                                    <tr>
                                        <th className="th-cant">Cantidad</th>
                                        <th className="th-desc">Descripción</th>
                                        <th className="th-actions"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {form.items.map((item, index) => (
                                        <tr key={index}>
                                            <td className="td-cant">
                                                <HorizontalStepper
                                                    value={parseInt(item.cantidad) || 1}
                                                    onChange={(val) => updateItem(index, 'cantidad', String(val))}
                                                    min={1}
                                                    step={1}
                                                />
                                            </td>
                                            <td className="td-desc">
                                                <input
                                                    type="text"
                                                    placeholder="Descripción de la carga o paquete"
                                                    className="table-input"
                                                    value={item.descripcion}
                                                    onChange={(e) => updateItem(index, 'descripcion', e.target.value)}
                                                />
                                            </td>
                                            <td className="td-actions">
                                                {form.items.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItemRow(index)}
                                                        className="row-delete-btn"
                                                        aria-label="Eliminar fila"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button
                            type="button"
                            onClick={addItemRow}
                            className="add-row-btn"
                        >
                            <Plus size={16} />
                            <span>Agregar fila</span>
                        </button>
                    </div>

                    {/* Signature Pads */}
                    <div className="signatures-grid">
                        <div className="signature-pad-card">
                            <SignaturePad
                                label="Nombre y firma Entrega"
                                onSignatureChange={(val) => updateField('firma_entrega_data', val)}
                            />
                            <input
                                type="text"
                                placeholder="Nombre de contacto de retiro"
                                className="signature-name-input"
                                value={form.firma_entrega_nombre}
                                onChange={(e) => updateField('firma_entrega_nombre', e.target.value)}
                                required
                            />
                        </div>

                        <div className="signature-pad-card">
                            <SignaturePad
                                label="Nombre y firma Recibe"
                                onSignatureChange={(val) => updateField('firma_recibe_data', val)}
                            />
                            <input
                                type="text"
                                placeholder="Nombre de quién recibe"
                                className="signature-name-input"
                                value={form.firma_recibe_nombre}
                                onChange={(e) => updateField('firma_recibe_nombre', e.target.value)}
                                required
                            />
                        </div>

                        <div className="signature-pad-card">
                            <SignaturePad
                                label="Nombre y firma Piloto"
                                onSignatureChange={(val) => updateField('firma_piloto_data', val)}
                            />
                            <input
                                type="text"
                                placeholder="Nombre del piloto"
                                className="signature-name-input"
                                value={form.firma_piloto_nombre}
                                onChange={(e) => updateField('firma_piloto_nombre', e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Submit Button (Centered) */}
                    <div className="form-submit-row">
                        <button
                            type="submit"
                            className="form-submit-btn"
                            disabled={isSaving}
                        >
                            <Save size={18} />
                            <span>{isSaving ? 'Creando nota...' : 'Crear Nota de Envío'}</span>
                        </button>
                    </div>
                </form>
            </main>

            {/* Success Modal */}
            <SuccessModal
                isOpen={isSuccessModalOpen}
                note={createdNote}
                onClose={resetForm}
            />
        </div>
    );
}
