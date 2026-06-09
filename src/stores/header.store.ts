import { create } from 'zustand';
import { ReactNode } from 'react';

interface HeaderState {
    title: string;
    leftSlot: ReactNode | null;
    centerSlot: ReactNode | null;
    rightSlot: ReactNode | null;

    // Actions
    setHeader: (config: Partial<Omit<HeaderState, 'setHeader' | 'resetHeader'>>) => void;
    resetHeader: () => void;
}

const initialState = {
    title: '',
    leftSlot: null,
    centerSlot: null,
    rightSlot: null,
};

export const useHeaderStore = create<HeaderState>((set) => ({
    ...initialState,

    setHeader: (config) => set((state: HeaderState) => ({ ...state, ...config })),
    resetHeader: () => set(initialState),
}));
