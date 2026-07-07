import { useState, useRef, useEffect } from 'react';
import { Copy, GripVertical, Plus, Search, Trash2, X } from 'lucide-react';
import { useCatalog } from '@/features/catalog/useCatalog';

import { IconButton } from '@/components/ui/button/IconButton/IconButton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog';
import { Portal } from '@/components/ui/portal/Portal';
import { SearchableSelect } from '@/components/ui/select/SearchableSelect/SearchableSelect';
import { UNIT_OPTIONS } from '@/lib/constants';
import { NumericInput } from '@/components/ui/input/NumericInput';

import type { EditorSectionsProps } from './EditorSections.types';
import './EditorSections.styles.css';

// New imports for logistics
import { DatePicker } from '@/components/ui/date-picker/DatePicker';
import { DEPARTAMENTOS } from '@/lib/constants/guatemala';
import { cn } from '@/lib/utils/cn';
import { Select } from '@/components/ui/select/Select';

export function EditorSections({
    readOnly = false,
    hideHeaderCard = false,
    projectName,
    description,
    shippingDate,
    deliveryDate,
    shippingAddress = { department: '', municipality: '', zone: '', details: '' },
    sections,
    options,
    selectedBrandId,
    selectedBrandName,
    selectedAgencyId,
    selectedAgencyName,
    selectedContactId,
    selectedContactName,
    isLoadingEntities,
    currencySymbol,
    formatAmount,
    onSelectBrand,
    onSelectAgency,
    onSelectContact,
    onCreateBrand,
    onCreateAgency,
    onCreateContact,
    onProjectNameChange,
    onDescriptionChange,
    onShippingDateChange,
    onDeliveryDateChange,
    onShippingAddressChange,
    onAddSection,
    onDuplicateSection,
    onRemoveSection,
    onUpdateSectionName,
    onUpdateSectionMode,
    onUpdateGlobalPrice,
    onAddItem,
    onRemoveItem,
    onUpdateItemName,
    onUpdateItemQty,
    onUpdateItemPrice,
    onUpdateItemUnit,
}: EditorSectionsProps) {
    const { items: catalogItems } = useCatalog();
    const [catalogPickerFor, setCatalogPickerFor] = useState<{ sectionId: string; itemId: string } | null>(null);
    const [catalogSearch, setCatalogSearch] = useState('');
    const catalogSearchRef = useRef<HTMLInputElement>(null);

    // Auto-focus search input when catalog picker opens
    useEffect(() => {
        if (catalogPickerFor && catalogSearchRef.current) {
            catalogSearchRef.current.focus();
        }
    }, [catalogPickerFor]);

    const handleOpenCatalogPicker = (sectionId: string, itemId: string) => {
        setCatalogSearch('');
        setCatalogPickerFor({ sectionId, itemId });
    };

    const handleSelectCatalogItem = (catItem: typeof catalogItems[number]) => {
        if (!catalogPickerFor) return;
        onUpdateItemName(catalogPickerFor.sectionId, catalogPickerFor.itemId, catItem.name);
        onUpdateItemPrice(catalogPickerFor.sectionId, catalogPickerFor.itemId, catItem.price);
        onUpdateItemUnit(catalogPickerFor.sectionId, catalogPickerFor.itemId, catItem.unit);
        setCatalogPickerFor(null);
    };

    // State for confirm dialog when switching to global with existing items
    const [confirmSwitch, setConfirmSwitch] = useState<{ sectionId: string; itemsTotal: number } | null>(null);

    const handleModeSwitch = (sectionId: string, mode: 'detailed' | 'global') => {
        if (mode === 'global') {
            const section = sections.find(s => s.id === sectionId);
            if (section) {
                const hasFilledItems = section.items.some(item => item.name.trim() !== '' || item.price > 0);
                const itemsTotal = section.items.reduce((sum, item) => sum + item.qty * item.price, 0);

                if (hasFilledItems) {
                    setConfirmSwitch({ sectionId, itemsTotal });
                    return;
                }
            }
        }
        onUpdateSectionMode(sectionId, mode);
    };

    const handleConfirmGlobalSwitch = () => {
        if (!confirmSwitch) return;
        // Auto-suggest the items total as the global price
        onUpdateGlobalPrice(confirmSwitch.sectionId, confirmSwitch.itemsTotal);
        onUpdateSectionMode(confirmSwitch.sectionId, 'global');
        setConfirmSwitch(null);
    };

    return (
        <>
        <div className="layout-left">
            {!hideHeaderCard && (
            <div className="quote-card">
                <div className="form-grid">
                    {readOnly ? (
                        <>
                            <div className="form-group">
                                <label className="form-label">Cliente</label>
                                <p className="form-value">{selectedBrandName || '—'}</p>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Agencia</label>
                                <p className="form-value">{selectedAgencyName || 'Sin agencia'}</p>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Contacto</label>
                                <p className="form-value">{selectedContactName || '—'}</p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="form-group">
                                <label className="form-label">Cliente</label>
                                <SearchableSelect
                                    placeholder="Seleccionar cliente..."
                                    value={selectedBrandId || ''}
                                    options={options.brands}
                                    isLoading={isLoadingEntities}
                                    onChange={onSelectBrand}
                                    creatable
                                    onCreateNew={onCreateBrand}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Agencia</label>
                                <SearchableSelect
                                    placeholder="Seleccionar agencia..."
                                    value={selectedAgencyId || ''}
                                    options={options.agencies}
                                    isLoading={isLoadingEntities}
                                    onChange={onSelectAgency}
                                    specialOption={{ value: 'none', label: 'Sin agencia' }}
                                    creatable
                                    onCreateNew={onCreateAgency}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Contacto</label>
                                <SearchableSelect
                                    placeholder="Seleccionar contacto..."
                                    value={selectedContactId || ''}
                                    options={options.contacts}
                                    isLoading={isLoadingEntities}
                                    onChange={onSelectContact}
                                    creatable
                                    onCreateNew={onCreateContact}
                                />
                            </div>
                        </>
                    )}

                    <div className="form-group full">
                        <label className="form-label">Nombre del proyecto</label>
                        {readOnly ? (
                            <p className="form-value">{projectName || '—'}</p>
                        ) : (
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Ej: Campaña Q2 2026"
                                value={projectName}
                                onChange={(event) => onProjectNameChange(event.target.value)}
                            />
                        )}
                    </div>
                    <div className="form-group full">
                        <label className="form-label">Descripción</label>
                        {readOnly ? (
                            <p className="form-value">{description || '—'}</p>
                        ) : (
                            <textarea
                                className="form-textarea"
                                placeholder="Detalles del proyecto..."
                                value={description}
                                onChange={(event) => onDescriptionChange(event.target.value)}
                            />
                        )}
                    </div>

                    {/* Sección de Logística de Envío y Entrega */}
                    <div className="form-group full">
                        <div style={{ borderTop: '1px solid var(--separator)', margin: '16px 0 8px 0' }} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Fecha de envío</label>
                        {readOnly ? (
                            <p className="form-value">{shippingDate ? new Date(shippingDate).toLocaleDateString('es-GT', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</p>
                        ) : (
                            <DatePicker
                                value={shippingDate || ''}
                                onChange={(value) => onShippingDateChange?.(value)}
                                placeholder="Fecha de envío..."
                            />
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Fecha de entrega</label>
                        {readOnly ? (
                            <p className="form-value">{deliveryDate ? new Date(deliveryDate).toLocaleDateString('es-GT', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</p>
                        ) : (
                            <DatePicker
                                value={deliveryDate || ''}
                                onChange={(value) => onDeliveryDateChange?.(value)}
                                placeholder="Fecha de entrega..."
                            />
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Departamento</label>
                        {readOnly ? (
                            <p className="form-value">{shippingAddress?.department || '—'}</p>
                        ) : (
                            <Select
                                value={shippingAddress?.department || ''}
                                placeholder="Departamento..."
                                options={DEPARTAMENTOS.map((d) => ({ value: d.name, label: d.name }))}
                                variant="field"
                                onChange={(value) => {
                                    onShippingAddressChange?.({
                                        department: value,
                                        municipality: '', // reset municipality
                                        zone: '', // reset zone
                                        details: shippingAddress?.details || ''
                                    });
                                }}
                            />
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Municipio</label>
                        {readOnly ? (
                            <p className="form-value">{shippingAddress?.municipality || '—'}</p>
                        ) : (
                            <Select
                                value={shippingAddress?.municipality || ''}
                                placeholder="Municipio..."
                                options={DEPARTAMENTOS.find(d => d.name === shippingAddress?.department)?.municipios.map((m) => ({
                                    value: m.name,
                                    label: m.name
                                })) || []}
                                variant="field"
                                disabled={!shippingAddress?.department}
                                onChange={(value) => {
                                    onShippingAddressChange?.({
                                        department: shippingAddress?.department || '',
                                        municipality: value,
                                        zone: '', // reset zone
                                        details: shippingAddress?.details || ''
                                    });
                                }}
                            />
                        )}
                    </div>

                    {/* Mostrar Zona sólo si aplica para este municipio */}
                    {(() => {
                        const selectedDept = DEPARTAMENTOS.find(d => d.name === shippingAddress?.department);
                        const selectedMuni = selectedDept?.municipios.find(m => m.name === shippingAddress?.municipality);
                        const muniZones = selectedMuni?.zones;
                        const hasZones = muniZones && muniZones.length > 0;

                        if (!hasZones) return null;

                        return (
                            <div className="form-group">
                                <label className="form-label">Zona</label>
                                {readOnly ? (
                                    <p className="form-value">{shippingAddress?.zone ? `Zona ${shippingAddress.zone}` : '—'}</p>
                                ) : (
                                    <Select
                                        value={shippingAddress?.zone || ''}
                                        placeholder="Zona..."
                                        options={muniZones.map((z) => ({ value: z.toString(), label: `Zona ${z}` }))}
                                        variant="field"
                                        onChange={(value) => {
                                            onShippingAddressChange?.({
                                                ...shippingAddress,
                                                zone: value
                                            });
                                        }}
                                    />
                                )}
                            </div>
                        );
                    })()}

                    <div className="form-group full">
                        <label className="form-label">Dirección detallada (Calle, avenida, aldea, caserío, colonia, casa...)</label>
                        {readOnly ? (
                            <p className="form-value">{shippingAddress?.details || '—'}</p>
                        ) : (
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Ej. Km 14.5 Carretera a El Salvador, Condominio Las Luces, Casa 25"
                                value={shippingAddress?.details || ''}
                                onChange={(e) => {
                                    onShippingAddressChange?.({
                                        ...shippingAddress,
                                        details: e.target.value
                                    });
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>
            )}

            {sections.map((section, index) => (
                <div key={section.id} className="quote-card">
                    <div className="section-header">
                        <div className="section-header-left">
                            {!readOnly && <GripVertical className="drag-handle" size={20} />}
                            {readOnly ? (
                                <h3 className="section-title">{section.name || `Sección ${index + 1}`}</h3>
                            ) : (
                                <input
                                    value={section.name || ''}
                                    placeholder={`Sección ${index + 1}`}
                                    onChange={(event) => onUpdateSectionName(section.id, event.target.value)}
                                    className="section-title editable-input"
                                />
                            )}
                        </div>
                        {!readOnly ? (
                            <div className="section-actions">
                                <IconButton icon={Copy} title="Duplicar sección" onClick={() => onDuplicateSection(section.id)} />
                                <IconButton icon={Trash2} variant="danger" title="Eliminar sección" onClick={() => onRemoveSection(section.id)} />
                                <div className="segmented-control">
                                    <button
                                        className={`segment-btn ${section.mode === 'detailed' ? 'active' : ''}`}
                                        onClick={() => handleModeSwitch(section.id, 'detailed')}
                                    >
                                        Detallado
                                    </button>
                                    <button
                                        className={`segment-btn ${section.mode === 'global' ? 'active' : ''}`}
                                        onClick={() => handleModeSwitch(section.id, 'global')}
                                    >
                                        Global
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <span className="section-mode-label">
                                {section.mode === 'detailed' ? 'Detallado' : 'Global'}
                            </span>
                        )}
                    </div>

                    <div className="section-body">
                        {/* ─── Item rows ─── */}
                        {section.items.map((item) => {
                            const unitOption = UNIT_OPTIONS.find(u => u.value === item.unit);
                            const unitLabel = item.qty === 1
                                ? (unitOption?.label ?? item.unit)
                                : (unitOption?.labelPlural ?? item.unit);

                            return (
                            <div key={item.id} className="item-row">
                                {readOnly ? (
                                    /* ── Read-only item ── */
                                    <div className="item-readonly">
                                        <span className="item-name">{item.name || 'Sin descripción'}</span>
                                        {section.mode === 'detailed' ? (
                                            <div className="item-calc">
                                                <span className="item-calc-detail">
                                                    {new Intl.NumberFormat('es-GT').format(item.qty)} {unitLabel} × {formatAmount(item.price)}
                                                </span>
                                                <span className="item-calc-total">{formatAmount(item.qty * item.price)}</span>
                                            </div>
                                        ) : (
                                            item.qty > 0 && (
                                                <span className="item-qty-chip">{new Intl.NumberFormat('es-GT').format(item.qty)} {unitLabel}</span>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    /* ── Editable item ── */
                                    <div className="item-editable">
                                        <div className="item-row-top">
                                            <button
                                                type="button"
                                                className="item-row-catalog-picker-btn"
                                                title="seleccionar del catálogo"
                                                onClick={() => handleOpenCatalogPicker(section.id, item.id)}
                                            >
                                                <Plus size={12} strokeWidth={2.5} />
                                            </button>
                                            <input
                                                className="item-description-input"
                                                placeholder="descripción del item..."
                                                value={item.name}
                                                onChange={(e) => {
                                                    onUpdateItemName(section.id, item.id, e.target.value);
                                                }}
                                            />
                                            <IconButton icon={Trash2} variant="danger" title="Eliminar item" onClick={() => onRemoveItem(section.id, item.id)} />
                                        </div>
                                        <div className="item-row-bottom">
                                            <div className="item-qty-group">
                                                <NumericInput
                                                    className="item-qty-input"
                                                    value={item.qty}
                                                    onChange={(val) => onUpdateItemQty(section.id, item.id, Math.max(1, val))}
                                                    precision={2}
                                                />
                                                <select
                                                    className="item-unit-select"
                                                    value={item.unit}
                                                    onChange={(e) => onUpdateItemUnit(section.id, item.id, e.target.value)}
                                                >
                                                    {UNIT_OPTIONS.map(opt => (
                                                        <option key={opt.value} value={opt.value}>
                                                            {item.qty === 1 ? opt.label : opt.labelPlural}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            {section.mode === 'detailed' && (
                                                <>
                                                    <span className="item-multiply-sign">×</span>
                                                    <div className="item-price-group">
                                                        <span className="item-price-prefix">{currencySymbol}</span>
                                                        <NumericInput
                                                            className="item-price-input"
                                                            value={item.price}
                                                            onChange={(val) => onUpdateItemPrice(section.id, item.id, val)}
                                                            placeholder="0"
                                                            precision={2}
                                                        />
                                                    </div>
                                                    <span className="item-equals-sign">=</span>
                                                    <span className="item-line-total">{formatAmount(item.qty * item.price)}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                            );
                        })}

                        {!readOnly && !(section.mode === 'global' && readOnly) && (
                            <button className="add-block-btn" onClick={() => onAddItem(section.id)}>
                                <div className="add-btn-icon">
                                    <Plus size={16} strokeWidth={2.5} />
                                </div>
                                Agregar nuevo item
                            </button>
                        )}

                        {/* ─── Global subtotal (always below items) ─── */}
                        {section.mode === 'global' && (
                            <div className="global-subtotal-row">
                                <span className="global-subtotal-label">Subtotal:</span>
                                {!readOnly ? (
                                    <span className="global-subtotal-editable">
                                        {currencySymbol}
                                        <NumericInput
                                            className="global-subtotal-input"
                                            value={section.globalPrice || 0}
                                            onChange={(val) => onUpdateGlobalPrice(section.id, val)}
                                            placeholder="0"
                                            precision={2}
                                        />
                                    </span>
                                ) : (
                                    <span className="global-subtotal-value">{formatAmount(section.globalPrice)}</span>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ))}

            {!readOnly && (
                <button className="add-section-btn" onClick={onAddSection}>
                    <div className="add-btn-icon-section">
                        <Plus size={16} strokeWidth={2.5} />
                    </div>
                    Agregar nueva sección
                </button>
            )}
        </div>

        <ConfirmDialog
            open={confirmSwitch !== null}
            title="Cambiar a modo global"
            message={`Tus items quedarán guardados pero no se usarán para el cálculo. El precio global se inicializará en ${confirmSwitch ? formatAmount(confirmSwitch.itemsTotal) : ''}.`}
            confirmLabel="Cambiar a global"
            cancelLabel="Cancelar"
            destructive={false}
            onConfirm={handleConfirmGlobalSwitch}
            onCancel={() => setConfirmSwitch(null)}
        />

        {/* ─── Catalog Picker Popup ─── */}
        {catalogPickerFor !== null && (
            <Portal>
                <div className="catalog-picker-overlay" onClick={() => setCatalogPickerFor(null)}>
                    <div className="catalog-picker" onClick={(e) => e.stopPropagation()}>
                        <div className="catalog-picker__header">
                            <span className="catalog-picker__title">seleccionar del catálogo</span>
                            <button className="catalog-picker__close" onClick={() => setCatalogPickerFor(null)} aria-label="Cerrar">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="catalog-picker__search">
                            <Search size={16} className="catalog-picker__search-icon" />
                            <input
                                ref={catalogSearchRef}
                                className="catalog-picker__search-input"
                                placeholder="buscar item..."
                                value={catalogSearch}
                                onChange={(e) => setCatalogSearch(e.target.value)}
                            />
                        </div>
                        <div className="catalog-picker__list">
                            {(() => {
                                const filtered = catalogItems.filter(cat =>
                                    cat.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
                                    cat.category.toLowerCase().includes(catalogSearch.toLowerCase())
                                );
                                if (filtered.length === 0) {
                                    return <p className="catalog-picker__empty">no se encontraron items</p>;
                                }
                                return filtered.map((catItem) => (
                                    <button
                                        key={catItem.id}
                                        type="button"
                                        className="catalog-picker__item"
                                        onClick={() => handleSelectCatalogItem(catItem)}
                                    >
                                        <span className="catalog-picker__item-name">{catItem.name.toLowerCase()}</span>
                                        <span className="catalog-picker__item-details">
                                            <span className="catalog-picker__item-category">{catItem.category.toLowerCase()}</span>
                                            <span className="catalog-picker__item-price">{currencySymbol}{catItem.price}</span>
                                        </span>
                                    </button>
                                ));
                            })()}
                        </div>
                    </div>
                </div>
            </Portal>
        )}
        </>
    );
}
