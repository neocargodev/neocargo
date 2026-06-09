import { useState } from 'react';
import type { BrandsFilterValue } from './DashboardScreen.types';

/**
 * Logic for the DashboardScreen template (view-specific logic).
 */
export function useDashboardScreenLogic() {
    const [brandsFilter, setBrandsFilter] = useState<BrandsFilterValue>('brands');
    
    return {
        brandsFilter,
        setBrandsFilter
    };
}
