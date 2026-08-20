import React from 'react';
import { EnviosHeader } from '../_components/envios-header/EnviosHeader';
import { EnviosToolbar } from '../_components/envios-toolbar/EnviosToolbar';

export default function NotasEnvioLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col min-h-screen bg-bg-primary text-label-primary">
            {/* Top Navbar with Logo and Theme Switcher */}
            <EnviosHeader />

            {/* Main Screen Content */}
            <div className="flex-1 pb-24">
                {children}
            </div>

            {/* Responsive Bottom Floating Toolbar */}
            <EnviosToolbar />
        </div>
    );
}
