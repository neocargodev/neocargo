'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Save, LogOut } from 'lucide-react';
import { useSupabase } from '@/hooks/useSupabase';
import { FormField } from '@/components/ui/form-field/FormField';
import { SignaturePad } from './_signature-pad/SignaturePad';
import { SuccessModal } from './_success-modal/SuccessModal';
import { useDeliveryFormLogic } from './DeliveryForm.logic';
import './DeliveryForm.styles.css';

export function DeliveryForm() {
    const router = useRouter();
    const supabase = useSupabase();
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
            {/* Header / Top Bar */}
            <header className="delivery-form-header">
                <div className="delivery-form-logo-wrap">
                    <Image
                        src="/images/neo-cargo-logo.png"
                        alt="Neo Cargo"
                        width={140}
                        height={40}
                        className="delivery-form-logo"
                    />
                </div>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="delivery-form-logout-btn"
                    title="cerrar sesión"
                >
                    <LogOut size={16} />
                    <span>cerrar sesión</span>
                </button>
            </header>

            <main className="delivery-form-main">
                <form onSubmit={handleSubmit} className="delivery-form-card">
                    {/* Title and Top Fields */}
                    <div className="delivery-form-top-row">
                        <div className="delivery-form-title-wrap">
                            <h1 className="delivery-form-title">nueva nota de envío</h1>
                            <p className="delivery-form-subtitle">ingresa los datos del traslado de carga</p>
                        </div>
                        
                        <div className="delivery-form-meta-fields">
                            <div className="meta-box number-box">
                                <span className="meta-label">número de envío</span>
                                <span className="meta-value">{deliveryNumber}</span>
                            </div>

                            <div className="meta-box date-box">
                                <label htmlFor="delivery-date" className="meta-label">fecha</label>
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
                            <h2 className="address-section-title">datos de retiro</h2>
                            <div className="address-fields">
                                <FormField
                                    label="entrega (nombre)"
                                    type="text"
                                    placeholder="contacto de retiro"
                                    value={form.retiro_entrega}
                                    onChange={(e) => updateField('retiro_entrega', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="teléfono"
                                    type="tel"
                                    placeholder="teléfono de contacto"
                                    value={form.retiro_telefono}
                                    onChange={(e) => updateField('retiro_telefono', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="dirección"
                                    type="text"
                                    placeholder="dirección de retiro"
                                    value={form.retiro_direccion}
                                    onChange={(e) => updateField('retiro_direccion', e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Datos de Entrega */}
                        <div className="address-section-card">
                            <h2 className="address-section-title">datos de entrega</h2>
                            <div className="address-fields">
                                <FormField
                                    label="entrega (nombre)"
                                    type="text"
                                    placeholder="quién recibe"
                                    value={form.entrega_entrega}
                                    onChange={(e) => updateField('entrega_entrega', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="teléfono"
                                    type="tel"
                                    placeholder="teléfono de contacto"
                                    value={form.entrega_telefono}
                                    onChange={(e) => updateField('entrega_telefono', e.target.value)}
                                    required
                                />
                                <FormField
                                    label="dirección"
                                    type="text"
                                    placeholder="dirección de entrega"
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
                            label="datos de unidad (ej. placas, tipo de cabezal, furgón)"
                            type="text"
                            placeholder="ingresa los datos del vehículo y piloto"
                            value={form.retiro_unidad}
                            onChange={(e) => updateField('retiro_unidad', e.target.value)}
                            required
                        />
                    </div>

                    {/* Table of Items */}
                    <div className="delivery-items-card">
                        <h2 className="address-section-title">artículos de envío</h2>
                        <div className="table-responsive">
                            <table className="items-table">
                                <thead>
                                    <tr>
                                        <th className="th-cant">cantidad</th>
                                        <th className="th-desc">descripción</th>
                                        <th className="th-actions"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {form.items.map((item, index) => (
                                        <tr key={index}>
                                            <td className="td-cant">
                                                <input
                                                    type="text"
                                                    placeholder="ej. 2 o 1 caja"
                                                    className="table-input"
                                                    value={item.cantidad}
                                                    onChange={(e) => updateItem(index, 'cantidad', e.target.value)}
                                                />
                                            </td>
                                            <td className="td-desc">
                                                <input
                                                    type="text"
                                                    placeholder="descripción de la carga"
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
                                                        aria-label="eliminar fila"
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
                            <span>agregar fila</span>
                        </button>
                    </div>

                    {/* Signature Pads */}
                    <div className="signatures-grid">
                        <div className="signature-pad-card">
                            <SignaturePad
                                label="nombre y firma entrega"
                                onSignatureChange={(val) => updateField('firma_entrega_data', val)}
                            />
                            <input
                                type="text"
                                placeholder="nombre del contacto de retiro"
                                className="signature-name-input"
                                value={form.firma_entrega_nombre}
                                onChange={(e) => updateField('firma_entrega_nombre', e.target.value)}
                                required
                            />
                        </div>

                        <div className="signature-pad-card">
                            <SignaturePad
                                label="nombre y firma recibe"
                                onSignatureChange={(val) => updateField('firma_recibe_data', val)}
                            />
                            <input
                                type="text"
                                placeholder="nombre de quién recibe"
                                className="signature-name-input"
                                value={form.firma_recibe_nombre}
                                onChange={(e) => updateField('firma_recibe_nombre', e.target.value)}
                                required
                            />
                        </div>

                        <div className="signature-pad-card">
                            <SignaturePad
                                label="nombre y firma piloto"
                                onSignatureChange={(val) => updateField('firma_piloto_data', val)}
                            />
                            <input
                                type="text"
                                placeholder="nombre del piloto"
                                className="signature-name-input"
                                value={form.firma_piloto_nombre}
                                onChange={(e) => updateField('firma_piloto_nombre', e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="form-submit-row">
                        <button
                            type="submit"
                            className="form-submit-btn"
                            disabled={isSaving}
                        >
                            <Save size={18} />
                            <span>{isSaving ? 'creando...' : 'crear nota de envío'}</span>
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
