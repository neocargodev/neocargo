import { useState } from 'react';
import {
    BookmarkPlus,
    Clapperboard,
    Palette,
    Settings,
    FileText,
    Camera,
    Music,
    Award,
    Check
} from 'lucide-react';
import { Modal } from '@/components/ui/modal/Modal';
import { cn } from '@/lib/utils/cn';
import './SaveAsTemplateModal.styles.css';

interface SaveAsTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (name: string, description: string, icon: string, color: string) => void;
    defaultName?: string;
}

const TEMPLATE_ICONS = [
    { id: 'production', icon: Clapperboard, color: 'blue', label: 'Producción' },
    { id: 'creative', icon: Palette, color: 'violet', label: 'Creativo' },
    { id: 'tech', icon: Settings, color: 'emerald', label: 'Técnico' },
    { id: 'admin', icon: FileText, color: 'amber', label: 'Admin' },
    { id: 'video', icon: Camera, color: 'rose', label: 'Video' },
    { id: 'audio', icon: Music, color: 'blue', label: 'Audio' },
    { id: 'special', icon: Award, color: 'violet', label: 'Especial' },
];

export function SaveAsTemplateModal({
    isOpen,
    onClose,
    onSave,
    defaultName = '',
}: SaveAsTemplateModalProps) {
    const [name, setName] = useState(defaultName);
    const [description, setDescription] = useState('');
    const [selectedIcon, setSelectedIcon] = useState(TEMPLATE_ICONS[0]);

    const handleSave = () => {
        const trimmedName = name.trim();
        if (!trimmedName) return;
        onSave(trimmedName, description.trim(), selectedIcon.id, selectedIcon.color);
        setName('');
        setDescription('');
        setSelectedIcon(TEMPLATE_ICONS[0]);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Guardar como plantilla"
            maxWidth="460px"
        >
            <div className="save-template-modal">
                <p className="save-template-modal__help">
                    Elige un icono y nombre para tu nueva plantilla.
                </p>

                <div className="save-template-modal__field">
                    <label className="save-template-modal__label">Icono</label>
                    <div className="save-template-modal__icon-grid">
                        {TEMPLATE_ICONS.map((item) => {
                            const Icon = item.icon;
                            const isSelected = selectedIcon.id === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={cn(
                                        "stm-icon-option",
                                        `stm-icon-option--${item.color}`,
                                        isSelected && "is-selected"
                                    )}
                                    onClick={() => setSelectedIcon(item)}
                                    title={item.label}
                                >
                                    <Icon size={20} />
                                    {isSelected && (
                                        <div className="stm-icon-option__check">
                                            <Check size={10} strokeWidth={3} />
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="save-template-modal__field">
                    <label className="save-template-modal__label" htmlFor="template-name">
                        Nombre
                    </label>
                    <input
                        id="template-name"
                        className="save-template-modal__input"
                        type="text"
                        placeholder="Ej: Filmación corporativa"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={80}
                        autoFocus
                        spellCheck={false}
                    />
                </div>

                <div className="save-template-modal__field">
                    <label className="save-template-modal__label" htmlFor="template-desc">
                        Descripción <span className="save-template-modal__optional">(opcional)</span>
                    </label>
                    <input
                        id="template-desc"
                        className="save-template-modal__input"
                        type="text"
                        placeholder="Descripción de la plantilla..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        maxLength={200}
                        spellCheck={false}
                    />
                </div>

                <div className="save-template-modal__actions">
                    <button className="stm-btn-secondary" onClick={onClose}>
                        Cancelar
                    </button>
                    <button
                        className="stm-btn-primary"
                        onClick={handleSave}
                        disabled={!name.trim()}
                    >
                        <BookmarkPlus size={16} />
                        Guardar Plantilla
                    </button>
                </div>
            </div>
        </Modal>
    );
}
