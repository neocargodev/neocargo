'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

export function useAccessGate() {
    const [code, setCode] = useState('');
    const [showCode, setShowCode] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const toggleShowCode = useCallback(() => {
        setShowCode((prev) => !prev);
    }, []);

    const handleSubmit = useCallback(
        (e: React.FormEvent, onVerify: (code: string) => void) => {
            e.preventDefault();
            if (code.trim()) onVerify(code.trim());
        },
        [code]
    );

    return { code, setCode, showCode, toggleShowCode, inputRef, handleSubmit };
}
