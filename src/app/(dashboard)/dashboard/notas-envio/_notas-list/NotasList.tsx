'use client';

import React from 'react';
import { Search, Download, AlertCircle, FileText, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card/Card';
import { useNotasListLogic } from './NotasList.logic';
import './NotasList.styles.css';

export function NotasList() {
    const {
        notes,
        isLoading,
        error,
        searchQuery,
        setSearchQuery,
        downloadingNoteId,
        handleDownloadPdf,
    } = useNotasListLogic();

    // Format Date: e.g., DD/MM/YYYY
    const formatDate = (dateStr: string) => {
        try {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                return `${parts[2]}/${parts[1]}/${parts[0]}`;
            }
            return new Date(dateStr).toLocaleDateString('es-GT', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <div className="notas-list-wrapper">
            <div className="notas-list-header-row">
                <div>
                    <h1 className="notas-list-title">notas de envío</h1>
                    <p className="notas-list-subtitle">listado histórico de traslados y entregas</p>
                </div>
            </div>

            {/* Filter / Search Bar */}
            <div className="notas-list-filter-row">
                <div className="search-input-wrapper">
                    <Search className="search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="buscar por número de envío, contacto, dirección..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Table Container */}
            <Card className="notas-list-card">
                {isLoading ? (
                    <div className="notas-list-loading">
                        <Loader2 className="animate-spin" size={32} />
                        <span>cargando notas de envío...</span>
                    </div>
                ) : error ? (
                    <div className="notas-list-error">
                        <AlertCircle size={32} />
                        <span>error al cargar notas de envío: {error.toLowerCase()}</span>
                    </div>
                ) : notes.length === 0 ? (
                    <div className="notas-list-empty">
                        <FileText size={48} />
                        <h3>no hay notas de envío</h3>
                        <p>
                            {searchQuery
                                ? 'no se encontraron resultados para los filtros aplicados.'
                                : 'las notas de envío creadas por los pilotos aparecerán aquí.'}
                        </p>
                    </div>
                ) : (
                    <div className="notas-table-container">
                        <table className="notas-table">
                            <thead>
                                <tr>
                                    <th>fecha</th>
                                    <th>número de envío</th>
                                    <th>retiro (origen)</th>
                                    <th>entrega (destino)</th>
                                    <th>unidad</th>
                                    <th className="th-center">acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notes.map((note) => (
                                    <tr key={note.id}>
                                        <td className="font-semibold">{formatDate(note.date)}</td>
                                        <td className="font-bold text-primary">{note.delivery_number}</td>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{note.retiro_entrega}</span>
                                                <span className="text-muted text-xs">{note.retiro_direccion}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{note.entrega_entrega}</span>
                                                <span className="text-muted text-xs">{note.entrega_direccion}</span>
                                            </div>
                                        </td>
                                        <td className="text-muted">{note.retiro_unidad}</td>
                                        <td className="td-center">
                                            <button
                                                type="button"
                                                onClick={() => handleDownloadPdf(note)}
                                                className="notas-list-download-btn"
                                                disabled={downloadingNoteId === note.id}
                                                aria-label={`descargar pdf de nota ${note.delivery_number}`}
                                            >
                                                {downloadingNoteId === note.id ? (
                                                    <Loader2 className="animate-spin" size={16} />
                                                ) : (
                                                    <Download size={16} />
                                                )}
                                                <span>{downloadingNoteId === note.id ? 'generando...' : 'descargar'}</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
}
