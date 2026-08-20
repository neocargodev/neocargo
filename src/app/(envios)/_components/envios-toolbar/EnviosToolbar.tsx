'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Truck, PlusCircle, LogOut } from 'lucide-react';
import { motion } from 'motion/react';
import { useSupabase } from '@/hooks/useSupabase';
import { Modal } from '@/components/ui/modal/Modal';
import { cn } from '@/lib/utils/cn';
import './EnviosToolbar.styles.css';

export function EnviosToolbar() {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = useSupabase();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const navItems = [
        {
            id: 'list',
            label: 'Notas de Envío',
            path: '/notas-envio',
            icon: Truck,
        },
        {
            id: 'nueva',
            label: 'Nueva Nota',
            path: '/notas-envio/nueva',
            icon: PlusCircle,
        },
    ];

    const isItemActive = (itemPath: string) => {
        if (itemPath === '/notas-envio') {
            return pathname === '/notas-envio';
        }
        return pathname.startsWith(itemPath);
    };

    const handleConfirmLogout = async () => {
        setIsLoggingOut(true);
        try {
            await supabase.auth.signOut();
            router.push('/notas-envio/login');
        } finally {
            setIsLoggingOut(false);
            setIsLogoutModalOpen(false);
        }
    };

    return (
        <>
            <div className="envios-toolbar-wrapper">
                <nav className="envios-toolbar" aria-label="Navegación de notas de envío">
                    <div className="envios-toolbar__items">
                        {navItems.map((item) => {
                            const isActive = isItemActive(item.path);
                            const Icon = item.icon;

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={cn(
                                        "envios-toolbar__item",
                                        isActive && "envios-toolbar__item--active"
                                    )}
                                    onClick={() => router.push(item.path)}
                                    aria-label={item.label}
                                    title={item.label}
                                >
                                    <div className="envios-toolbar__icon-box">
                                        <Icon size={20} />
                                    </div>
                                    <span className="envios-toolbar__label">{item.label}</span>

                                    {isActive && (
                                        <motion.div
                                            layoutId="envios-toolbar-active-pill"
                                            className="envios-toolbar__active-pill"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                                        />
                                    )}
                                </button>
                            );
                        })}

                        {/* Logout Option */}
                        <button
                            type="button"
                            className="envios-toolbar__item envios-toolbar__item--logout"
                            onClick={() => setIsLogoutModalOpen(true)}
                            aria-label="Cerrar sesión"
                            title="Cerrar sesión"
                        >
                            <div className="envios-toolbar__icon-box">
                                <LogOut size={20} />
                            </div>
                            <span className="envios-toolbar__label">Cerrar Sesión</span>
                        </button>
                    </div>
                </nav>
            </div>

            {/* Logout Confirmation Modal */}
            <Modal
                isOpen={isLogoutModalOpen}
                onClose={() => !isLoggingOut && setIsLogoutModalOpen(false)}
                title="Cerrar Sesión"
                description="¿Deseas salir del sistema de notas de envío?"
                primaryActionLabel="Cerrar Sesión"
                secondaryActionLabel="Cancelar"
                primaryActionDestructive={true}
                isPrimaryLoading={isLoggingOut}
                onPrimaryAction={handleConfirmLogout}
            >
                <p className="text-sm text-label-secondary">
                    Tu sesión se cerrará de forma segura. Puedes volver a ingresar con tus credenciales en cualquier momento.
                </p>
            </Modal>
        </>
    );
}
