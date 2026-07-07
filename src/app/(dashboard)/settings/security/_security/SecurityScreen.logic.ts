import { useState } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import { showToast } from '@/components/ui/toast/Toast';

export function useSecurityScreen() {
    const supabase = useSupabase();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

    const handleUpdatePassword = async () => {
        if (!newPassword || newPassword.length < 6) {
            showToast('error', 'La contraseña debe tener al menos 6 caracteres');
            return;
        }
        if (newPassword !== confirmPassword) {
            showToast('error', 'Las contraseñas no coinciden');
            return;
        }
        setIsUpdatingPassword(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            showToast('success', 'Contraseña actualizada correctamente');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            showToast('error', err.message || 'Error al actualizar la contraseña');
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    return {
        newPassword,
        setNewPassword,
        confirmPassword,
        setConfirmPassword,
        isUpdatingPassword,
        handleUpdatePassword,
    };
}
