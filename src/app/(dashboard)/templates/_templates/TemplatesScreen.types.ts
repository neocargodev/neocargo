export interface Template {
    id: string;
    name: string;
    icon: string;
    color?: string;
    description: string;
    categories: string[];
    usageCount: number;
    created_at: string;
}

export type TemplatesScreenProps = Record<string, never>;
