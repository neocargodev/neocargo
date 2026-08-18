import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DeliveryForm } from './_delivery-form/DeliveryForm';

export default async function NewDeliveryNotePage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/notas-envio/login');
    }

    return (
        <main className="min-h-screen">
            <DeliveryForm />
        </main>
    );
}
