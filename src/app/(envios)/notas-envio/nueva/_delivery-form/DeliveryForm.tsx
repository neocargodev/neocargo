'use client';

import React from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
    Plus,
    Trash2,
    Save,
    LogOut,
    SunMedium,
    Moon,
    ArrowLeft,
    CheckCircle2,
    Download,
    RotateCcw,
    Eye
} from 'lucide-react';
import { useSupabase } from '@/hooks/useSupabase';
import { useTheme } from '@/components/ui/theme-provider/ThemeProvider';
import { FormField } from '@/components/ui/form-field/FormField';
import { HorizontalStepper } from '@/components/ui/horizontal-stepper/HorizontalStepper';
import { PdfDeliveryNote } from '@/features/delivery-notes/components/pdf-delivery-note/PdfDeliveryNote';
import { cn } from '@/lib/utils/cn';
import { SignaturePad } from './_signature-pad/SignaturePad';
import { useDeliveryFormLogic } from './DeliveryForm.logic';
import './DeliveryForm.styles.css';

// Dynamic import for PDFDownloadLink to prevent SSR hydration issues
const PDFDownloadLink = dynamic(
    () => import('@react-pdf/renderer').then(mod => mod.PDFDownloadLink),
    { ssr: false }
);

export function DeliveryForm() {
    const router = useRouter();
    const supabase = useSupabase();
    const { theme, setTheme } = useTheme();
    const {
        step,
        form,
        deliveryNumber,
        isSaving,
        createdNote,
        updateField,
        updateItem,
        addItemRow,
        removeItemRow,
        handleGoToPreview,
        handleBackToEdit,
        handleSaveNote,
        handleFinalize,
    } = useDeliveryFormLogic();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/notas-envio/login');
    };

    // Format Date for preview: DD/MM/YYYY
    const formattedDate = React.useMemo(() => {
        try {
            const parts = form.date.split('-');
            if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
            return form.date;
        } catch {
            return form.date;
        }
    }, [form.date]);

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
                {/* ═══════════════════════════════════════════════
                    STEP 1: FORM EDITING MODE (SEPARATE SECTION CARDS)
                    ═══════════════════════════════════════════════ */}
                {step === 'form' && (
                    <form onSubmit={handleGoToPreview} className="delivery-form-sections-stack">
                        {/* Card 1: Top Header & Metadata */}
                        <div className="delivery-section-card">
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
                        </div>

                        {/* Card 2 & 3: Retiro & Entrega Grid */}
                        <div className="delivery-address-grid">
                            {/* Card 2: Datos de Retiro */}
                            <div className="delivery-section-card">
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

                            {/* Card 3: Datos de Entrega */}
                            <div className="delivery-section-card">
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

                        {/* Card 4: Datos de Unidad */}
                        <div className="delivery-section-card">
                            <h2 className="address-section-title">Datos de Unidad</h2>
                            <FormField
                                label="Vehículo / Placas / Furgón"
                                type="text"
                                placeholder="Placas, tipo de cabezal, furgón o vehículo"
                                value={form.retiro_unidad}
                                onChange={(e) => updateField('retiro_unidad', e.target.value)}
                                required
                            />
                        </div>

                        {/* Card 5: Artículos de Envío (Cantidad arriba, Descripción amplia abajo) */}
                        <div className="delivery-section-card">
                            <div className="section-header-row">
                                <h2 className="address-section-title">Artículos de Envío</h2>
                                <span className="items-count-badge">
                                    {form.items.length} {form.items.length === 1 ? 'artículo' : 'artículos'}
                                </span>
                            </div>

                            <div className="items-cards-list">
                                {form.items.map((item, index) => (
                                    <div key={index} className="item-card-row">
                                        <div className="item-card-top">
                                            <div className="item-stepper-wrap">
                                                <span className="item-stepper-label">Cantidad</span>
                                                <HorizontalStepper
                                                    value={parseInt(item.cantidad) || 1}
                                                    onChange={(val) => updateItem(index, 'cantidad', String(val))}
                                                    min={1}
                                                    step={1}
                                                />
                                            </div>

                                            {form.items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeItemRow(index)}
                                                    className="item-delete-btn"
                                                    aria-label="Eliminar artículo"
                                                    title="Eliminar artículo"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>

                                        <div className="item-card-bottom">
                                            <textarea
                                                placeholder="Descripción detallada de la carga o paquete..."
                                                className="item-desc-textarea"
                                                rows={2}
                                                value={item.descripcion}
                                                onChange={(e) => updateItem(index, 'descripcion', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={addItemRow}
                                className="add-row-btn"
                            >
                                <Plus size={16} />
                                <span>Agregar artículo</span>
                            </button>
                        </div>

                        {/* Card 6: Firmas Digitales */}
                        <div className="delivery-section-card">
                            <h2 className="address-section-title">Firmas Digitales</h2>
                            <div className="signatures-grid">
                                <div className="signature-pad-card">
                                    <SignaturePad
                                        label="Firma Entrega"
                                        onSignatureChange={(val) => updateField('firma_entrega_data', val)}
                                    />
                                    <FormField
                                        label="Nombre Entrega"
                                        type="text"
                                        placeholder="Nombre completo"
                                        value={form.firma_entrega_nombre}
                                        onChange={(e) => updateField('firma_entrega_nombre', e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="signature-pad-card">
                                    <SignaturePad
                                        label="Firma Recibe"
                                        onSignatureChange={(val) => updateField('firma_recibe_data', val)}
                                    />
                                    <FormField
                                        label="Nombre Recibe"
                                        type="text"
                                        placeholder="Nombre completo"
                                        value={form.firma_recibe_nombre}
                                        onChange={(e) => updateField('firma_recibe_nombre', e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="signature-pad-card">
                                    <SignaturePad
                                        label="Firma Piloto"
                                        onSignatureChange={(val) => updateField('firma_piloto_data', val)}
                                    />
                                    <FormField
                                        label="Nombre Piloto"
                                        type="text"
                                        placeholder="Nombre completo"
                                        value={form.firma_piloto_nombre}
                                        onChange={(e) => updateField('firma_piloto_nombre', e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button (Centered) */}
                        <div className="form-submit-row">
                            <button
                                type="submit"
                                className="form-submit-btn"
                            >
                                <Eye size={18} />
                                <span>Crear Nota de Envío</span>
                            </button>
                        </div>
                    </form>
                )}

                {/* ═══════════════════════════════════════════════
                    STEP 2: PREVIEW MODE (SEPARATE SECTION CARDS)
                    ═══════════════════════════════════════════════ */}
                {step === 'preview' && (
                    <div className="delivery-form-sections-stack preview-stack">
                        {/* Card 1: Top Header & Metadata */}
                        <div className="delivery-section-card">
                            <div className="delivery-form-top-row">
                                <div className="delivery-form-title-wrap">
                                    <h1 className="delivery-form-title">Vista Previa de la Nota</h1>
                                    <p className="delivery-form-subtitle">Verifica que todos los datos sean correctos antes de guardar</p>
                                </div>
                                
                                <div className="delivery-form-meta-fields">
                                    <div className="meta-box number-box">
                                        <span className="meta-label">Número de envío</span>
                                        <span className="meta-value">{deliveryNumber}</span>
                                    </div>

                                    <div className="meta-box date-box">
                                        <span className="meta-label">Fecha</span>
                                        <span className="meta-value">{formattedDate}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Card 2 & 3: Retiro & Entrega Preview */}
                        <div className="delivery-address-grid">
                            <div className="delivery-section-card">
                                <h2 className="address-section-title">Datos de Retiro</h2>
                                <div className="preview-field-list">
                                    <div className="preview-field-item">
                                        <span className="preview-field-label">Entrega:</span>
                                        <span className="preview-field-value">{form.retiro_entrega || '-'}</span>
                                    </div>
                                    <div className="preview-field-item">
                                        <span className="preview-field-label">Teléfono:</span>
                                        <span className="preview-field-value">{form.retiro_telefono || '-'}</span>
                                    </div>
                                    <div className="preview-field-item">
                                        <span className="preview-field-label">Dirección:</span>
                                        <span className="preview-field-value">{form.retiro_direccion || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="delivery-section-card">
                                <h2 className="address-section-title">Datos de Entrega</h2>
                                <div className="preview-field-list">
                                    <div className="preview-field-item">
                                        <span className="preview-field-label">Entrega:</span>
                                        <span className="preview-field-value">{form.entrega_entrega || '-'}</span>
                                    </div>
                                    <div className="preview-field-item">
                                        <span className="preview-field-label">Teléfono:</span>
                                        <span className="preview-field-value">{form.entrega_telefono || '-'}</span>
                                    </div>
                                    <div className="preview-field-item">
                                        <span className="preview-field-label">Dirección:</span>
                                        <span className="preview-field-value">{form.entrega_direccion || '-'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Card 4: Unidad Preview */}
                        <div className="delivery-section-card">
                            <h2 className="address-section-title">Datos de Unidad</h2>
                            <div className="preview-field-item">
                                <span className="preview-field-label">Vehículo / Placas:</span>
                                <span className="preview-field-value">{form.retiro_unidad || '-'}</span>
                            </div>
                        </div>

                        {/* Card 5: Items Preview */}
                        <div className="delivery-section-card">
                            <h2 className="address-section-title">Artículos de Envío</h2>
                            <div className="preview-items-list">
                                {form.items
                                    .filter(item => item.descripcion.trim() !== '')
                                    .map((item, index) => (
                                        <div key={index} className="preview-item-box">
                                            <span className="preview-item-qty">Cant. {item.cantidad}</span>
                                            <p className="preview-item-desc">{item.descripcion}</p>
                                        </div>
                                    ))}
                            </div>
                        </div>

                        {/* Card 6: Signatures Preview */}
                        <div className="delivery-section-card">
                            <h2 className="address-section-title">Firmas Digitales</h2>
                            <div className="signatures-grid">
                                <div className="preview-signature-box">
                                    <span className="preview-signature-role">Entrega</span>
                                    {form.firma_entrega_data ? (
                                        <img
                                            src={form.firma_entrega_data}
                                            alt="Firma Entrega"
                                            className="preview-signature-img"
                                        />
                                    ) : (
                                        <div className="preview-no-signature">Sin firma</div>
                                    )}
                                    <span className="preview-signature-name">{form.firma_entrega_nombre || '-'}</span>
                                </div>

                                <div className="preview-signature-box">
                                    <span className="preview-signature-role">Recibe</span>
                                    {form.firma_recibe_data ? (
                                        <img
                                            src={form.firma_recibe_data}
                                            alt="Firma Recibe"
                                            className="preview-signature-img"
                                        />
                                    ) : (
                                        <div className="preview-no-signature">Sin firma</div>
                                    )}
                                    <span className="preview-signature-name">{form.firma_recibe_nombre || '-'}</span>
                                </div>

                                <div className="preview-signature-box">
                                    <span className="preview-signature-role">Piloto</span>
                                    {form.firma_piloto_data ? (
                                        <img
                                            src={form.firma_piloto_data}
                                            alt="Firma Piloto"
                                            className="preview-signature-img"
                                        />
                                    ) : (
                                        <div className="preview-no-signature">Sin firma</div>
                                    )}
                                    <span className="preview-signature-name">{form.firma_piloto_nombre || '-'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Preview Action Buttons */}
                        <div className="preview-actions-stack">
                            <button
                                type="button"
                                onClick={handleSaveNote}
                                className="form-submit-btn"
                                disabled={isSaving}
                            >
                                <Save size={18} />
                                <span>{isSaving ? 'Guardando...' : 'Guardar Nota de Envío'}</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleBackToEdit}
                                className="form-secondary-btn"
                                disabled={isSaving}
                            >
                                <ArrowLeft size={16} />
                                <span>Regresar a Editar</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════════
                    STEP 3: SUCCESS & DOWNLOAD MODE (STANDALONE CARD)
                    ═══════════════════════════════════════════════ */}
                {step === 'success' && createdNote && (
                    <div className="delivery-section-card success-card-container">
                        <div className="success-card-content">
                            <CheckCircle2 size={64} className="success-icon-pulsing" />
                            <h1 className="delivery-form-title">¡Nota de Envío Guardada!</h1>
                            <p className="delivery-form-subtitle">
                                La nota de envío <span className="font-bold text-primary">{createdNote.delivery_number}</span> ha sido guardada en el sistema con éxito.
                            </p>

                            <div className="success-actions-stack">
                                <PDFDownloadLink
                                    document={<PdfDeliveryNote note={createdNote} />}
                                    fileName={`Nota_Envio_${createdNote.delivery_number}.pdf`}
                                    className="form-submit-btn"
                                >
                                    {({ loading }) => (
                                        <>
                                            <Download size={18} />
                                            <span>{loading ? 'Generando PDF...' : 'Descargar Nota de Envío (PDF)'}</span>
                                        </>
                                    )}
                                </PDFDownloadLink>

                                <button
                                    type="button"
                                    onClick={handleFinalize}
                                    className="form-secondary-btn"
                                >
                                    <RotateCcw size={16} />
                                    <span>Finalizar y Crear Nueva Nota</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
