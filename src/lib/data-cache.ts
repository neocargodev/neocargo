'use client';

import useSWR, { type SWRConfiguration, type SWRResponse } from 'swr';

export interface CachedResourceState<T> {
    data: T | undefined;
    isLoading: boolean;
    error: string | null;
    mutate: SWRResponse<T, Error>['mutate'];
}

const DEFAULT_CONFIG: SWRConfiguration = {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 30_000,
    keepPreviousData: true,
    shouldRetryOnError: true,
    errorRetryCount: 2,
    errorRetryInterval: 2_000,
};

export function useCachedResource<T>(
    key: string | null,
    fetcher: () => Promise<T>,
    config?: SWRConfiguration<T, Error>
): CachedResourceState<T> {
    const response = useSWR<T, Error>(key, key ? fetcher : null, {
        ...DEFAULT_CONFIG,
        ...config,
    });

    return {
        data: response.data,
        isLoading: response.isLoading,
        error: response.error?.message ?? null,
        mutate: response.mutate,
    };
}

export function createScopedKey(scope: string, ...parts: Array<string | number | boolean | null | undefined>) {
    return [scope, ...parts.filter((part) => part !== null && part !== undefined && part !== '')].join(':');
}