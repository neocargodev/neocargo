import { useState } from 'react';
import { EntityHeroProps } from './EntityHero.types';
import { useEntityHeroLogic } from './EntityHero.logic';
import { Avatar } from '@/components/ui/avatar/Avatar';
import { AvatarSelector } from '@/components/ui/avatar-selector/AvatarSelector';
import { Mail, Phone, MapPin, Copy, Check, Camera, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ACCEPTED_AVATAR_EXTENSIONS } from '@/lib/constants/avatars';
import { EntityBadge } from '@/features/directory/components/EntityBadge/EntityBadge';
import { formatPhone } from '@/lib/utils';
import './EntityHero.styles.css';

const bubbleSpring = { type: 'spring' as const, stiffness: 200, damping: 28 };
const contentTransition = { duration: 0.25, ease: [0.22, 1, 0.36, 1] as const };

interface ContactBubbleProps {
    value: string;
    Icon: React.ElementType;
    copyLabel: string;
    isCopied: boolean;
    onCopy: () => void;
}

function ContactBubble({ value, Icon, copyLabel, isCopied, onCopy }: ContactBubbleProps) {
    const [isHovered, setIsHovered] = useState(false);
    const isOpen = isHovered || isCopied;

    return (
        <motion.button
            className={`entity-hero__contact-bubble ${isCopied ? 'is-copied' : ''}`}
            animate={{
                width: isOpen ? 320 : 48,
                paddingLeft: isOpen ? 20 : 16,
                paddingRight: isOpen ? 20 : 16,
                gap: isOpen ? 4 : 0,
            }}
            transition={bubbleSpring}
            onClick={onCopy}
            onPointerEnter={() => setIsHovered(true)}
            onPointerLeave={() => setIsHovered(false)}
            aria-label={copyLabel}
            title={copyLabel}
        >
            <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                    <motion.span
                        key={isCopied ? 'copied' : 'value'}
                        className="entity-hero__contact-content"
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={contentTransition}
                    >
                        {isCopied ? (
                            <>
                                <Check size={14} className="entity-hero__contact-icon entity-hero__contact-icon--success" />
                                <span className="entity-hero__contact-text">¡Copiado!</span>
                            </>
                        ) : (
                            <>
                                <Icon size={14} className="entity-hero__contact-icon" />
                                <span className="entity-hero__contact-text">{value}</span>
                                <Copy size={12} className="entity-hero__contact-copy-icon" />
                            </>
                        )}
                    </motion.span>
                ) : (
                    <motion.span
                        key="icon"
                        className="entity-hero__contact-icon-wrap"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                    >
                        <Icon size={16} className="entity-hero__contact-icon" />
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    );
}

export function EntityHero({ entity, type, typeLabel, onAvatarChange, children }: EntityHeroProps) {
    const {
        copiedField,
        handleCopy,
        handleAvatarClick,
        handleAvatarSelect,
        handleDrop,
        handleDragOver,
        handleDragLeave,
        handleFileInputChange,
        fileInputRef,
        previewUrl,
        isUploading,
        isCompressing,
        isDragOver,
        isUploadType,
        isSelectorOpen,
        setIsSelectorOpen,
    } = useEntityHeroLogic({
        entityId: entity.id,
        entityType: type,
        onAvatarChange,
    });

    const displayAvatarSrc = previewUrl || entity.logo_url;
    const isLoading = isUploading || isCompressing;

    return (
        <>
            <div className="entity-hero">
                <button
                    type="button"
                    className={`entity-hero__avatar-wrapper ${isDragOver ? 'is-drag-over' : ''}`}
                    onClick={handleAvatarClick}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    aria-label={isUploadType ? 'subir foto de perfil' : 'seleccionar avatar'}
                    title={isUploadType ? 'subir foto de perfil' : 'seleccionar avatar'}
                >
                    <Avatar
                        name={entity.name}
                        src={displayAvatarSrc}
                        size="xl"
                    />

                    {/* Hover overlay */}
                    <span className="entity-hero__avatar-overlay" aria-hidden="true">
                        {isLoading ? (
                            <Loader2 size={24} className="entity-hero__avatar-spinner" />
                        ) : (
                            <Camera size={20} />
                        )}
                    </span>

                    {/* Hidden file input for upload types */}
                    {isUploadType && (
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={ACCEPTED_AVATAR_EXTENSIONS}
                            onChange={handleFileInputChange}
                            className="entity-hero__file-input"
                            aria-hidden="true"
                            tabIndex={-1}
                        />
                    )}
                </button>

                <div className="entity-hero__details">
                    <div className="entity-hero__header">
                        <div className="entity-hero__info">
                            <h1 className="entity-hero__name">{entity.name}</h1>
                            <div className="entity-hero__badge-row">
                                <EntityBadge type={type} label={typeLabel} />
                            </div>

                            <div className="entity-hero__contact-stack">
                                {entity.email && (
                                    <ContactBubble
                                        value={entity.email}
                                        Icon={Mail}
                                        copyLabel="Copiar correo electrónico"
                                        isCopied={copiedField === 'email'}
                                        onCopy={() => handleCopy(entity.email!, 'email')}
                                    />
                                )}

                                {entity.phone && (
                                    <ContactBubble
                                        value={formatPhone(entity.phone)}
                                        Icon={Phone}
                                        copyLabel="Copiar número de teléfono"
                                        isCopied={copiedField === 'phone'}
                                        onCopy={() => handleCopy(entity.phone!, 'phone')}
                                    />
                                )}

                                {entity.address && (
                                    <ContactBubble
                                        value={entity.address}
                                        Icon={MapPin}
                                        copyLabel="Copiar dirección"
                                        isCopied={copiedField === 'address'}
                                        onCopy={() => handleCopy(entity.address!, 'address')}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                    {children}
                </div>
            </div>

            {/* Avatar selector modal for contacts */}
            <AvatarSelector
                isOpen={isSelectorOpen}
                onClose={() => setIsSelectorOpen(false)}
                onSelect={handleAvatarSelect}
                currentAvatar={displayAvatarSrc}
            />
        </>
    );
}
