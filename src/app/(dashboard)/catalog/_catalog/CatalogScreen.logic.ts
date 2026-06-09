import { useState, useMemo } from 'react';
import { useCatalog } from '@/features/catalog/useCatalog';
import type { CatalogCategory } from './CatalogScreen.types';

export function useCatalogScreen() {
    const { items, isLoading, addItem, updateItem, deleteItem } = useCatalog();
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const allCategoryNames = useMemo(() => [...new Set(items.map((item) => item.category))], [items]);

    const categories = useMemo<CatalogCategory[]>(() => {
        const grouped = new Map<string, CatalogCategory>();
        items.forEach((item) => {
            if (!grouped.has(item.category)) {
                grouped.set(item.category, { name: item.category, icon: '📦', items: [] });
            }
            grouped.get(item.category)!.items.push(item);
        });
        return Array.from(grouped.values());
    }, [items]);

    const filtered = useMemo(() => {
        return categories
            .filter((cat) => categoryFilter === 'all' || cat.name === categoryFilter)
            .map((cat) => ({
                ...cat,
                items: cat.items.filter((item) =>
                    item.name.toLowerCase().includes(searchQuery.toLowerCase())
                ),
            }))
            .filter((cat) => cat.items.length > 0);
    }, [categories, categoryFilter, searchQuery]);

    return {
        categories: filtered,
        allCategoryNames,
        categoryFilter,
        setCategoryFilter,
        searchQuery,
        setSearchQuery,
        isLoading,
        addItem,
        updateItem,
        deleteItem,
    };
}
