export interface EntityDetailScreenProps {
    type: 'brand' | 'agency' | 'contact';
    entityId: string;
}

export interface EntityMetrics {
    totalRevenue: number;
    totalProjects: number;
    acceptanceRate: number;
    pendingQuotes: number;
}


export interface EntityDetail {
    id: string;
    name: string;
    logo_url?: string;
    email?: string;
    phone?: string;
    address?: string;
    notes?: string;
    created_at: string;
}

export interface RelatedEntity {
    id: string;
    name: string;
    type: 'brand' | 'agency' | 'contact';
}

export interface SimpleQuote {
    id: string;
    quote_number: string;
    project_name: string;
    status: 'draft' | 'sent' | 'accepted' | 'rejected';
    total: number;
    currency: 'GTQ' | 'USD';
    created_at: string;
}
