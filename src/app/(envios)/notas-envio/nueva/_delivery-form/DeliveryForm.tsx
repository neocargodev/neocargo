'use client';

import React from 'react';
import {
    Plus,
    Trash2,
    Save,
    Eye,
    Pencil,
    PenLine,
    Loader2,
    CheckCircle2,
    Download
} from 'lucide-react';
import { FormField } from '@/components/ui/form-field/FormField';
import { SearchableSelect } from '@/components/ui/select/SearchableSelect/SearchableSelect';
import { DEFAULT_VEHICLE_OPTIONS } from '@/features/delivery-notes/delivery-notes.constants';
import { HorizontalStepper } from '@/components/ui/horizontal-stepper/HorizontalStepper';
import { SignatureModal } from './_signature-modal/SignatureModal';
import { useDeliveryFormLogic } from './DeliveryForm.logic';
import type { DeliveryFormProps } from './DeliveryForm.types';
import './DeliveryForm.styles.css';

export function DeliveryForm(props?: DeliveryFormProps) {
    const {
        isAdmin,
        form,
        deliveryNumber,
        noteStatus,
        isReadOnly,
        isSaving,
        isAutoSaving,
        isPreviewing,
        activeSignatureModal,
        updateField,
        updateItem,
        addItemRow,
        removeItemRow,
        openSignatureModal,
        closeSignatureModal,
        handleSaveSignature,
        handleOpenPreviewTab,
        handleSaveAndFinalize,
        handleCancel,
        handleManualDownload,
    } = useDeliveryFormLogic(props);

    return (
        <div className="delivery-form-container">
            <main className="delivery-form-main">
                <form onSubmit={handleSaveAndFinalize} className="delivery-form-sections-stack">
                    {/* ── Card 1: Top Header & Metadata ── */}
                    <div className="delivery-section-card">
                        <div className="delivery-form-top-row">
                            <div className="delivery-form-title-wrap">
                                <div className="flex items-center gap-3">
                                    <h1 className="delivery-form-title">
                                        {isAdmin ? 'Editar Nota de Envío' : isReadOnly ? 'Nota de Envío' : 'Nueva Nota de Envío'}
                                    </h1>
                                    {isAdmin ? (
                                        <span className={`nota-status-badge nota-status-badge--${noteStatus}`}>
                                            {noteStatus === 'completed' ? 'Descargada' : 'Borrador'}
                                        </span>
                                    ) : isReadOnly ? (
                                        <span className="nota-status-badge nota-status-badge--completed">
                                            Descargada (Solo Lectura)
                                        </span>
                                    ) : (
                                        <span className="autosave-badge">
                                            {isAutoSaving ? (
                                                <>
                                                    <Loader2 size={12} className="animate-spin" />
                                                    <span>Guardando...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 size={12} className="text-success" />
                                                    <span>Autoguardado</span>
                                                </>
                                            )}
                                        </span>
                                    )}
                                </div>
                                <p className="delivery-form-subtitle">
                                    {isAdmin
                                        ? 'Modifica los datos del traslado de carga'
                                        : isReadOnly
                                        ? 'Esta nota de envío ha sido finalizada y descargada'
                                        : 'Ingresa los datos del traslado de carga'}
                                </p>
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
                                        disabled={isReadOnly}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Cards 2 & 3: Retiro & Entrega Grid ── */}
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
                                    disabled={isReadOnly}
                                    required
                                />
                                <FormField
                                    label="Teléfono"
                                    type="tel"
                                    placeholder="Teléfono de contacto"
                                    value={form.retiro_telefono}
                                    onChange={(e) => updateField('retiro_telefono', e.target.value)}
                                    disabled={isReadOnly}
                                    required
                                />
                                <FormField
                                    label="Dirección"
                                    type="text"
                                    placeholder="Dirección de retiro"
                                    value={form.retiro_direccion}
                                    onChange={(e) => updateField('retiro_direccion', e.target.value)}
                                    disabled={isReadOnly}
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
                                    disabled={isReadOnly}
                                    required
                                />
                                <FormField
                                    label="Teléfono"
                                    type="tel"
                                    placeholder="Teléfono de contacto"
                                    value={form.entrega_telefono}
                                    onChange={(e) => updateField('entrega_telefono', e.target.value)}
                                    disabled={isReadOnly}
                                    required
                                />
                                <FormField
                                    label="Dirección"
                                    type="text"
                                    placeholder="Dirección de entrega"
                                    value={form.entrega_direccion}
                                    onChange={(e) => updateField('entrega_direccion', e.target.value)}
                                    disabled={isReadOnly}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* ── Card 4: Datos de Unidad ── */}
                    <div className="delivery-section-card relative z-20">
                        <h2 className="address-section-title">Datos de Unidad</h2>
                        <div className="form-field-container">
                            <label className="form-field-label">Vehículo / Placas / Furgón</label>
                            <SearchableSelect
                                placeholder="Placas, tipo de cabezal, furgón o vehículo..."
                                value={form.retiro_unidad}
                                options={DEFAULT_VEHICLE_OPTIONS}
                                onChange={(val) => updateField('retiro_unidad', val)}
                                allowFreeText
                                disabled={isReadOnly}
                                required
                            />
                        </div>
                    </div>

                    {/* ── Card 5: Artículos de Envío ── */}
                    <div className="delivery-section-card relative z-10">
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
                                            {isReadOnly ? (
                                                <span className="font-bold text-base px-2">{item.cantidad}</span>
                                            ) : (
                                                <HorizontalStepper
                                                    value={parseInt(item.cantidad) || 1}
                                                    onChange={(val) => updateItem(index, 'cantidad', String(val))}
                                                    min={1}
                                                    step={1}
                                                />
                                            )}
                                        </div>

                                        {!isReadOnly && form.items.length > 1 && (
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
                                            disabled={isReadOnly}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {!isReadOnly && (
                            <button
                                type="button"
                                onClick={addItemRow}
                                className="add-row-btn"
                            >
                                <Plus size={16} />
                                <span>Agregar artículo</span>
                            </button>
                        )}
                    </div>

                    {/* ── Card 6: Firmas Digitales ── */}
                    <div className="delivery-section-card">
                        <h2 className="address-section-title">Firmas Digitales</h2>
                        <div className="signatures-grid">
                            {/* Firma Entrega */}
                            <div className="signature-pad-card">
                                <div className="signature-box-header">
                                    <span className="signature-role-label">Firma Entrega</span>
                                    {!isReadOnly && form.firma_entrega_data && (
                                        <div className="signature-header-actions">
                                            <button
                                                type="button"
                                                onClick={() => openSignatureModal('entrega')}
                                                className="signature-icon-action-btn"
                                                title="Cambiar firma"
                                                aria-label="Cambiar firma entrega"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {form.firma_entrega_data ? (
                                    <div
                                        className="signature-preview-box"
                                        onClick={() => !isReadOnly && openSignatureModal('entrega')}
                                        title={isReadOnly ? 'Firma registrada' : 'Clic para modificar firma'}
                                    >
                                        <img
                                            src={form.firma_entrega_data}
                                            alt="Firma Entrega"
                                            className="signature-preview-img"
                                        />
                                    </div>
                                ) : isReadOnly ? (
                                    <div className="signature-preview-box text-muted text-xs">
                                        Sin firma registrada
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => openSignatureModal('entrega')}
                                        className="signature-open-btn"
                                    >
                                        <PenLine size={18} />
                                        <span>Firmar</span>
                                    </button>
                                )}

                                <FormField
                                    label="Nombre Entrega"
                                    type="text"
                                    placeholder="Nombre completo"
                                    value={form.firma_entrega_nombre}
                                    onChange={(e) => updateField('firma_entrega_nombre', e.target.value)}
                                    disabled={isReadOnly}
                                    required
                                />
                            </div>

                            {/* Firma Recibe */}
                            <div className="signature-pad-card">
                                <div className="signature-box-header">
                                    <span className="signature-role-label">Firma Recibe</span>
                                    {!isReadOnly && form.firma_recibe_data && (
                                        <div className="signature-header-actions">
                                            <button
                                                type="button"
                                                onClick={() => openSignatureModal('recibe')}
                                                className="signature-icon-action-btn"
                                                title="Cambiar firma"
                                                aria-label="Cambiar firma recibe"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {form.firma_recibe_data ? (
                                    <div
                                        className="signature-preview-box"
                                        onClick={() => !isReadOnly && openSignatureModal('recibe')}
                                        title={isReadOnly ? 'Firma registrada' : 'Clic para modificar firma'}
                                    >
                                        <img
                                            src={form.firma_recibe_data}
                                            alt="Firma Recibe"
                                            className="signature-preview-img"
                                        />
                                    </div>
                                ) : isReadOnly ? (
                                    <div className="signature-preview-box text-muted text-xs">
                                        Sin firma registrada
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => openSignatureModal('recibe')}
                                        className="signature-open-btn"
                                    >
                                        <PenLine size={18} />
                                        <span>Firmar</span>
                                    </button>
                                )}

                                <FormField
                                    label="Nombre Recibe"
                                    type="text"
                                    placeholder="Nombre completo"
                                    value={form.firma_recibe_nombre}
                                    onChange={(e) => updateField('firma_recibe_nombre', e.target.value)}
                                    disabled={isReadOnly}
                                    required
                                />
                            </div>

                            {/* Firma Piloto */}
                            <div className="signature-pad-card">
                                <div className="signature-box-header">
                                    <span className="signature-role-label">Firma Piloto</span>
                                    {!isReadOnly && form.firma_piloto_data && (
                                        <div className="signature-header-actions">
                                            <button
                                                type="button"
                                                onClick={() => openSignatureModal('piloto')}
                                                className="signature-icon-action-btn"
                                                title="Cambiar firma"
                                                aria-label="Cambiar firma piloto"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {form.firma_piloto_data ? (
                                    <div
                                        className="signature-preview-box"
                                        onClick={() => !isReadOnly && openSignatureModal('piloto')}
                                        title={isReadOnly ? 'Firma registrada' : 'Clic para modificar firma'}
                                    >
                                        <img
                                            src={form.firma_piloto_data}
                                            alt="Firma Piloto"
                                            className="signature-preview-img"
                                        />
                                    </div>
                                ) : isReadOnly ? (
                                    <div className="signature-preview-box text-muted text-xs">
                                        Sin firma registrada
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => openSignatureModal('piloto')}
                                        className="signature-open-btn"
                                    >
                                        <PenLine size={18} />
                                        <span>Firmar</span>
                                    </button>
                                )}

                                <FormField
                                    label="Nombre Piloto"
                                    type="text"
                                    placeholder="Nombre completo"
                                    value={form.firma_piloto_nombre}
                                    onChange={(e) => updateField('firma_piloto_nombre', e.target.value)}
                                    disabled={isReadOnly}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* ── Action Buttons: Previsualizar + Guardar / Descargar ── */}
                    {isAdmin ? (
                        <div className="delivery-form-bottom-actions delivery-form-bottom-actions--admin">
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="form-action-btn form-action-btn--cancel"
                            >
                                <span>Cancelar</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleOpenPreviewTab}
                                disabled={isPreviewing}
                                className="form-action-btn form-action-btn--preview"
                            >
                                {isPreviewing ? (
                                    <Loader2 className="animate-spin" size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                                <span>Previsualizar</span>
                            </button>

                            <button
                                type="submit"
                                disabled={isSaving}
                                className="form-action-btn form-action-btn--save"
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 className="animate-spin" size={18} />
                                        <span>Guardando...</span>
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        <span>Guardar cambios</span>
                                    </>
                                )}
                            </button>
                        </div>
                    ) : (
                        <div className="delivery-form-bottom-actions">
                            <button
                                type="button"
                                onClick={handleOpenPreviewTab}
                                disabled={isPreviewing}
                                className="form-action-btn form-action-btn--preview"
                            >
                                {isPreviewing ? (
                                    <Loader2 className="animate-spin" size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                                <span>Previsualizar</span>
                            </button>

                            {isReadOnly ? (
                                <button
                                    type="button"
                                    onClick={handleManualDownload}
                                    className="form-action-btn form-action-btn--save"
                                >
                                    <Download size={18} />
                                    <span>Descargar PDF</span>
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="form-action-btn form-action-btn--save"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="animate-spin" size={18} />
                                            <span>Guardando y Descargando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            <span>Guardar</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    )}
                </form>
            </main>

            {/* ── Active Signature Modal ── */}
            {!isReadOnly && (
                <SignatureModal
                    isOpen={activeSignatureModal !== null}
                    onClose={closeSignatureModal}
                    onSaveSignature={handleSaveSignature}
                    title={
                        activeSignatureModal === 'entrega'
                            ? 'Firma Entrega'
                            : activeSignatureModal === 'recibe'
                            ? 'Firma Recibe'
                            : 'Firma Piloto'
                    }
                    initialSignature={
                        activeSignatureModal === 'entrega'
                            ? form.firma_entrega_data
                            : activeSignatureModal === 'recibe'
                            ? form.firma_recibe_data
                            : form.firma_piloto_data
                    }
                />
            )}
        </div>
    );
}
