/**
 * Auth Layout — Minimal layout for login/callback pages.
 * No sidebar, no navbar, no ThemeProvider — just centered content.
 */
export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="auth-layout">
            {children}
        </div>
    );
}
