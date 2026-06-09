import type { QuoteSection, QuoteExtra, QuoteTax } from '@/features/quotes/quotes.types';

export interface FinancialAdjustment {
    name?: string;
    type: 'percentage' | 'fixed' | string;
    value: number;
    isAgencyCommission?: boolean;
}

function normalizeTaxLabel(name?: string): string {
    return (name || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export function isAgencyCommissionTax(tax: Pick<FinancialAdjustment, 'name' | 'isAgencyCommission'>): boolean {
    const normalizedName = normalizeTaxLabel(tax.name);

    if (normalizedName.includes('comision de agencia')) {
        return true;
    }

    if (normalizedName === 'iva' || normalizedName.includes('timbre de prensa')) {
        return false;
    }

    return Boolean(tax.isAgencyCommission);
}

export function normalizeTaxes<T extends FinancialAdjustment>(taxes: T[]): T[] {
    return taxes.map((tax) => ({
        ...tax,
        isAgencyCommission: isAgencyCommissionTax(tax),
    }));
}

export interface FinancialSummary {
    subtotal: number;
    extrasTotal: number;
    preTaxTotal: number;
    agencyCommissionTotal: number;
    taxableBase: number;
    regularTaxesTotal: number;
    taxesTotal: number;
    grandTotal: number;
}

export function calculateAdjustmentAmount(baseAmount: number, adjustment: Pick<FinancialAdjustment, 'type' | 'value'>): number {
    return adjustment.type === 'fixed' ? adjustment.value : baseAmount * (adjustment.value / 100);
}

export function calculateExtrasTotal(subtotal: number, extras: Pick<FinancialAdjustment, 'type' | 'value'>[]): number {
    return extras.reduce((sum, extra) => sum + calculateAdjustmentAmount(subtotal, extra), 0);
}

export function getTaxBaseAmount(tax: FinancialAdjustment, preTaxTotal: number, taxableBase: number): number {
    return isAgencyCommissionTax(tax) ? preTaxTotal : taxableBase;
}

export function calculateTaxAmount(tax: FinancialAdjustment, preTaxTotal: number, taxableBase: number): number {
    return calculateAdjustmentAmount(getTaxBaseAmount(tax, preTaxTotal, taxableBase), tax);
}

export function calculateTaxSummary(
    preTaxTotal: number,
    taxes: FinancialAdjustment[]
): Pick<FinancialSummary, 'agencyCommissionTotal' | 'taxableBase' | 'regularTaxesTotal' | 'taxesTotal'> {
    const normalizedTaxes = normalizeTaxes(taxes);

    const agencyCommissionTotal = normalizedTaxes
        .filter((tax) => tax.isAgencyCommission)
        .reduce((sum, tax) => sum + calculateAdjustmentAmount(preTaxTotal, tax), 0);

    const taxableBase = preTaxTotal + agencyCommissionTotal;

    const regularTaxesTotal = normalizedTaxes
        .filter((tax) => !tax.isAgencyCommission)
        .reduce((sum, tax) => sum + calculateAdjustmentAmount(taxableBase, tax), 0);

    const taxesTotal = agencyCommissionTotal + regularTaxesTotal;

    return { agencyCommissionTotal, taxableBase, regularTaxesTotal, taxesTotal };
}

/**
 * Calculate all financial totals for a quote.
 * Pure function — no side effects, easily testable.
 */
export function calculateFinancials(
    sections: QuoteSection[],
    extras: QuoteExtra[],
    taxes: QuoteTax[]
): FinancialSummary {
    const subtotal = sections.reduce((sum, section) => {
        if (section.mode === 'global') return sum + section.globalPrice;
        return sum + section.items.reduce((s, item) => s + item.qty * item.price, 0);
    }, 0);

    const extrasTotal = calculateExtrasTotal(subtotal, extras);

    const preTaxTotal = subtotal + extrasTotal;

    const { agencyCommissionTotal, taxableBase, regularTaxesTotal, taxesTotal } = calculateTaxSummary(preTaxTotal, taxes);

    const grandTotal = preTaxTotal + taxesTotal;

    return {
        subtotal,
        extrasTotal,
        preTaxTotal,
        agencyCommissionTotal,
        taxableBase,
        regularTaxesTotal,
        taxesTotal,
        grandTotal,
    };
}
