import { useRouter } from 'next/navigation';
import { useLoginLogic } from '@/features/auth/auth.hooks';

/**
 * Logic for the LoginScreen template.
 * The core auth logic resides in features/auth.
 */
export function useLoginScreenLogic({ onBeforeRedirect }: { onBeforeRedirect?: () => Promise<void> } = {}) {
    const router = useRouter();

    const { state, handleEmailChange, handlePasswordChange, toggleShowPassword, handleLogin, handleGoogleLogin } = useLoginLogic({
        onSuccess: async () => {
            if (onBeforeRedirect) {
                await onBeforeRedirect();
            }
            router.push('/dashboard');
        },
    });

    return {
        state,
        handleEmailChange,
        handlePasswordChange,
        toggleShowPassword,
        handleLogin,
        handleGoogleLogin,
    };
}
