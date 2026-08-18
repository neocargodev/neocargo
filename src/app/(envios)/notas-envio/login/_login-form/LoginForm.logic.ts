import { useRouter } from 'next/navigation';
import { useLoginLogic } from '@/features/auth/auth.hooks';

export function useLoginFormLogic() {
    const router = useRouter();

    const {
        state,
        handleEmailChange,
        handlePasswordChange,
        toggleShowPassword,
        handleLogin,
    } = useLoginLogic({
        onSuccess: () => {
            router.push('/notas-envio/nueva');
        },
    });

    return {
        state,
        handleEmailChange,
        handlePasswordChange,
        toggleShowPassword,
        handleLogin,
    };
}
