import { useState } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { getErrorMessage } from '@/lib/utils';
import type { LoginProps, LoginFormState } from './auth.types';

export function useLoginLogic({ onSuccess }: LoginProps) {
    const [state, setState] = useState<LoginFormState>({
        email: '',
        password: '',
        showPassword: false,
        isLoading: false,
        error: null,
    });

    const supabase = useSupabase();

    const handleEmailChange = (email: string) => {
        setState((s) => ({ ...s, email, error: null }));
    };

    const handlePasswordChange = (password: string) => {
        setState((s) => ({ ...s, password, error: null }));
    };

    const toggleShowPassword = () => {
        setState((s) => ({ ...s, showPassword: !s.showPassword }));
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!state.email || !state.password) {
            setState((s) => ({ ...s, error: 'Por favor, ingresa tu correo y contraseña' }));
            return;
        }

        setState((s) => ({ ...s, isLoading: true, error: null }));

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: state.email,
                password: state.password,
            });

            if (error) throw error;

            onSuccess?.();
        } catch (err: unknown) {
            const message = getErrorMessage(err);
            setState((s) => ({ ...s, error: message || 'Error al iniciar sesión' }));
        } finally {
            setState((s) => ({ ...s, isLoading: false }));
        }
    };

    const handleGoogleLogin = async () => {
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        });
    };

    return {
        state,
        handleEmailChange,
        handlePasswordChange,
        toggleShowPassword,
        handleLogin,
        handleGoogleLogin,
    };
}
