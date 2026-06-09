import { useRef, forwardRef, useImperativeHandle } from 'react';
import { SelectLevel1 } from '@/components/ui/select/SelectLevel1';
import { Card } from '@/components/ui/card/Card';
import { ListRow } from '@/components/ui/list-row/ListRow';
import { Avatar } from '@/components/ui/avatar/Avatar';
import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { BrandsCardProps, BrandFilterType } from './BrandsCard.types';
import './BrandsCard.styles.css';

interface BrandsCardComponentProps extends BrandsCardProps {
    filter: BrandFilterType;
    onFilterChange: (val: BrandFilterType) => void;
}

export interface BrandsCardRef {
    playEntry: () => void;
    containerEl: HTMLDivElement | null;
}

export const BrandsCard = forwardRef<BrandsCardRef, BrandsCardComponentProps>(({
    brands,
    agencies = [],
    contacts = [],
    filter,
    onFilterChange,
    isLoading
}, ref) => {
    const listRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
        playEntry: () => { }, // No-op
        get containerEl() { return containerRef.current; }
    }));

    const filterLabel =
        filter === 'brands' ? 'Marcas' :
            filter === 'agencies' ? 'Agencias' :
                'Contactos';

    // Select the active data based on filter
    const activeItems = filter === 'brands' ? brands :
        filter === 'agencies' ? agencies :
            contacts;

    return (
        <div ref={containerRef}>
            <Card as="article" className="brands-card">
                <header className="brands-card-header">
                    <h3>Top {filterLabel}</h3>
                    <SelectLevel1
                        className="brands-filter"
                        value={filter}
                        onChange={(val) => onFilterChange(val as BrandFilterType)}
                        options={[
                            { value: 'brands', label: 'Marcas' },
                            { value: 'agencies', label: 'Agencias' },
                            { value: 'contacts', label: 'Contactos' }
                        ]}
                    />
                </header>

                <div className="brands-list" ref={listRef}>
                    {isLoading ? (
                        Array.from({ length: 8 }).map((_, i) => (
                            <ListRow key={i} showBorder={false} className="brand-pill">
                                <div className="brand-inner animate-pulse">
                                    <div className="brand-avatar-skeleton" />
                                    <div className="brand-info">
                                        <div className="h-4 w-32 bg-(--bg-primary) rounded mb-1" />
                                        <div className="h-3 w-20 bg-(--bg-primary) rounded" />
                                    </div>
                                    <div className="h-4 w-4 bg-(--bg-primary) rounded-full ml-auto" />
                                </div>
                            </ListRow>
                        ))
                    ) : activeItems.length > 0 ? (
                        activeItems.map((item, index) => (
                            <ListRow
                                key={`${item.name}-${index}`}
                                showBorder={false}
                                className="brand-pill"
                            >
                                <motion.div
                                    className="brand-inner"
                                    whileHover={{ x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 400,
                                        damping: 25
                                    }}
                                >
                                    <Avatar
                                        name={item.name}
                                        size="md"
                                    />
                                    <div className="brand-info">
                                        <span className="brand-name">{item.name}</span>
                                        <span className="brand-amount">{item.amount}</span>
                                    </div>
                                    <span className="brand-chevron-circle">
                                        <ChevronRight size={16} className="brand-chevron" />
                                    </span>
                                </motion.div>
                            </ListRow>
                        ))
                    ) : (
                        <div className="p-8 text-center text-(--text-muted)">
                            No hay {filterLabel.toLowerCase()} con cotizaciones aceptadas
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
});

BrandsCard.displayName = 'BrandsCard';
