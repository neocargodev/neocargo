'use client';

import React, { useRef, useState, useEffect } from 'react';
import { RotateCcw, X, Check } from 'lucide-react';
import { Portal } from '@/components/ui/portal/Portal';
import type { SignatureModalProps } from './SignatureModal.types';
import './SignatureModal.styles.css';

export function SignatureModal({
    isOpen,
    onClose,
    onSaveSignature,
    title,
    initialSignature,
}: SignatureModalProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [isEmpty, setIsEmpty] = useState(true);

    // Lock background scroll when modal is open
    useEffect(() => {
        if (!isOpen) return;

        const originalBodyOverflow = document.body.style.overflow;
        const originalHtmlOverflow = document.documentElement.style.overflow;
        const originalTouchAction = document.body.style.touchAction;

        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        document.body.style.touchAction = 'none';

        const canvas = canvasRef.current;
        if (!canvas) return;

        const setupCanvas = () => {
            const rect = canvas.getBoundingClientRect();
            canvas.width = rect.width * window.devicePixelRatio;
            canvas.height = rect.height * window.devicePixelRatio;

            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
                ctx.strokeStyle = '#0f172a'; // Rich deep ink
                ctx.lineWidth = 2.5;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';

                if (initialSignature) {
                    const img = new Image();
                    img.onload = () => {
                        ctx.drawImage(img, 0, 0, rect.width, rect.height);
                        setIsEmpty(false);
                    };
                    img.src = initialSignature;
                } else {
                    setIsEmpty(true);
                }
            }
        };

        const timer = setTimeout(setupCanvas, 50);

        return () => {
            clearTimeout(timer);
            document.body.style.overflow = originalBodyOverflow;
            document.documentElement.style.overflow = originalHtmlOverflow;
            document.body.style.touchAction = originalTouchAction;
        };
    }, [isOpen, initialSignature]);

    if (!isOpen) return null;

    const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        let clientX = 0;
        let clientY = 0;

        if ('touches' in e) {
            if (e.touches.length === 0) return { x: 0, y: 0 };
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        return {
            x: clientX - rect.left,
            y: clientY - rect.top,
        };
    };

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (e.cancelable) {
            e.preventDefault();
        }

        const coords = getCoords(e);
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.beginPath();
            ctx.moveTo(coords.x, coords.y);
            setIsDrawing(true);
        }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;
        if (e.cancelable) {
            e.preventDefault();
        }

        const coords = getCoords(e);
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.lineTo(coords.x, coords.y);
            ctx.stroke();
            setIsEmpty(false);
        }
    };

    const stopDrawing = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
    };

    const handleClear = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            const rect = canvas.getBoundingClientRect();
            ctx.clearRect(0, 0, rect.width, rect.height);
            setIsEmpty(true);
        }
    };

    const handleSave = () => {
        const canvas = canvasRef.current;
        if (!canvas || isEmpty) return;

        const dataUrl = canvas.toDataURL('image/png');
        onSaveSignature(dataUrl);
        onClose();
    };

    return (
        <Portal>
            <div
                className="signature-modal-overlay"
                onClick={onClose}
                onTouchMove={(e) => e.stopPropagation()}
            >
                <div
                    className="signature-modal"
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header with Title and Reset Button */}
                    <div className="signature-modal__header">
                        <div className="signature-modal__title-box">
                            <span className="signature-modal__title">{title}</span>
                            <span className="signature-modal__subtitle">Dibuja la firma digital con tu dedo o puntero</span>
                        </div>

                        <div className="signature-modal__header-actions">
                            <button
                                type="button"
                                onClick={handleClear}
                                className="signature-modal__reset-btn"
                                title="Restablecer firma"
                                disabled={isEmpty}
                            >
                                <RotateCcw size={14} />
                                <span>Restablecer</span>
                            </button>

                            <button
                                type="button"
                                onClick={onClose}
                                className="signature-modal__close-btn"
                                aria-label="Cerrar"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Canvas Area */}
                    <div className="signature-modal__body">
                        <div className="signature-modal__canvas-wrapper">
                            <canvas
                                ref={canvasRef}
                                className="signature-modal__canvas"
                                onMouseDown={startDrawing}
                                onMouseMove={draw}
                                onMouseUp={stopDrawing}
                                onMouseLeave={stopDrawing}
                                onTouchStart={startDrawing}
                                onTouchMove={draw}
                                onTouchEnd={stopDrawing}
                            />
                            <div className="signature-modal__guide-line">
                                <span className="signature-modal__guide-tag">Firma aquí</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="signature-modal__footer">
                        <button
                            type="button"
                            onClick={onClose}
                            className="signature-modal__cancel-btn"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={isEmpty}
                            className="signature-modal__save-btn"
                        >
                            <Check size={16} />
                            <span>Guardar</span>
                        </button>
                    </div>
                </div>
            </div>
        </Portal>
    );
}
