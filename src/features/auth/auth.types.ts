export interface LoginProps {
    onSuccess?: () => void;
}

export interface LoginFormState {
    email: string;
    password: string;
    showPassword: boolean;
    isLoading: boolean;
    error: string | null;
}
