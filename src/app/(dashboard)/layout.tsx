import { ThemeProvider } from "@/components/ui/theme-provider/ThemeProvider";
import { Sidebar } from "@/components/layout/sidebar/Sidebar";
import { Navbar } from "@/components/layout/navbar/Navbar";
import { Header } from "@/components/layout/header/Header";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Dashboard - Mac EstudiOS",
    description: "Panel de administración",
};

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Defense-in-depth: verify auth even though proxy handles it
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    return (
        <ThemeProvider>
            <Sidebar />
            <Navbar />
            <div className="dashboard-shell">
                <Header />
                <main className="flex-1 px-page">
                    {children}
                </main>
            </div>
        </ThemeProvider>
    );
}
