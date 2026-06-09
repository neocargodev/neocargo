import type { QuoteStatus } from '@/features/quotes/quotes.types';

export interface EditorTopbarProps {
    currency: 'GTQ' | 'USD';
    exchangeRate: number;
    accessCode: string;
    allowClientApproval: boolean;
    readOnly?: boolean;
    status?: QuoteStatus;
    quoteId?: string;
    publicUuid?: string;
    hasAgencyCommission?: boolean;
    uniqueViewers?: number;
    onCurrencyChange: (currency: 'GTQ' | 'USD') => void;
    onExchangeRateChange: (rate: number) => void;
    onAccessCodeChange: (code: string) => void;
    onAllowClientApprovalChange: (value: boolean) => void;
    onStatusChange?: (status: QuoteStatus) => void;
    onSaveDraft: () => void;
    onSendLink: (viewType: 'agency' | 'client') => void;
    onSaveAsTemplate?: () => void;
    onDuplicate?: () => void;
    onDelete?: () => void;
    onDownload?: (format: 'pdf' | 'excel', viewType: 'agency' | 'client') => void;
}
