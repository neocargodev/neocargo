import { ThemeProvider } from "@/components/ui/theme-provider/ThemeProvider";

export default function EnviosLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ThemeProvider>
            <div className="min-h-screen bg-bg-primary text-label-primary">
                {children}
            </div>
        </ThemeProvider>
    );
}
