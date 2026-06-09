/**
 * Formatea un monto numérico con su símbolo de moneda correspondiente.
 * Siguiendo las convenciones del proyecto (es-GT para GTQ, en-US para USD).
 */
export function formatCurrency(amount: number | string, currency: 'GTQ' | 'USD' = 'GTQ'): string {
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numericAmount)) return 'Q 0.00';

    const locale = currency === 'USD' ? 'en-US' : 'es-GT';

    // Para GTQ usamos el formato estándar es-GT pero aseguramos el espacio tras la Q si es necesario
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(numericAmount);
}
