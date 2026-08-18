import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { LoginForm } from './_login-form/LoginForm';

export default async function EnviosLoginPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
        redirect('/notas-envio/nueva');
    }

    return (
        <main className="min-h-screen">
            <LoginForm />
        </main>
    );
}
