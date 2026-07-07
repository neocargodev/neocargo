import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { getSupabaseUrl, getSupabaseServiceRoleKey } from '@/lib/env.server';

export async function GET() {
    try {
        const supabase = createClient(getSupabaseUrl(), getSupabaseServiceRoleKey());
        const { data, error } = await supabase
            .from('users')
            .select('settings')
            .limit(1)
            .maybeSingle();

        if (error || !data) {
            return NextResponse.json({ company: null });
        }

        return NextResponse.json({ company: data.settings?.company || null });
    } catch {
        return NextResponse.json({ company: null });
    }
}
