import { StyleSheet } from '@react-pdf/renderer';

export const styles = StyleSheet.create({
    page: {
        padding: '30 36 24 36',
        backgroundColor: '#FFFFFF',
        color: '#1F2937',
        fontFamily: 'Helvetica',
    },

    /* ── Header ── */
    fixedHeader: {
        marginBottom: 16,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        paddingBottom: 16,
        marginBottom: 16,
    },
    logoImg: {
        width: 140,
        height: 58,
        objectFit: 'contain',
    },
    companyNamePlaceholder: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    headerInfo: {
        alignItems: 'flex-end',
    },
    quoteTitle: {
        fontSize: 8.5,
        fontWeight: 'bold',
        color: '#9CA3AF',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    quoteNumber: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#111827',
        marginTop: 2,
    },
    quoteDate: {
        fontSize: 8.5,
        color: '#4B5563',
        marginTop: 2,
    },

    /* ── Project Block ── */
    projectBlock: {
        marginBottom: 16,
    },
    projectLabel: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#9CA3AF',
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    projectTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: -0.5,
        textTransform: 'uppercase',
        color: '#111827',
        marginBottom: 6,
    },
    projectDesc: {
        fontSize: 8.5,
        lineHeight: 1.4,
        color: '#4B5563',
    },

    /* ── Billing and Issuer Details ── */
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        paddingTop: 12,
        paddingBottom: 12,
        marginBottom: 16,
    },
    detailsCol: {
        flex: 1,
        paddingRight: 10,
    },
    detailsHeading: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#9CA3AF',
        letterSpacing: 1.5,
        marginBottom: 5,
        textTransform: 'uppercase',
    },
    detailsTextBrand: {
        fontSize: 9.5,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 3,
        textTransform: 'uppercase',
    },
    detailsTextCompanyName: {
        fontSize: 9.5,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 3,
        textTransform: 'uppercase',
    },
    detailsText: {
        fontSize: 8,
        color: '#4B5563',
        lineHeight: 1.3,
        marginTop: 1,
    },

    /* ── Items Table ── */
    itemsWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        paddingBottom: 16,
        marginBottom: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 14,
        marginBottom: 8,
        paddingLeft: 6,
        borderLeftWidth: 3,
        borderLeftColor: '#0039f5', // Neo Cargo corporate blue accent
    },
    sectionTitleText: {
        fontSize: 9.5,
        fontWeight: 'bold',
        color: '#111827',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#111827', // Black header background like reference
        padding: '6 8',
        alignItems: 'center',
        marginBottom: 6,
    },
    tableHeaderCol: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    // Columns
    colDesc: { flex: 6, paddingRight: 10 },
    colDescOnly: { flex: 1, paddingRight: 10 },
    colQty: { flex: 2, textAlign: 'center' },
    colPrice: { flex: 2, textAlign: 'right' },
    colTotal: { flex: 2, textAlign: 'right' },

    // Rows
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 0.5,
        borderBottomColor: '#E5E7EB',
        paddingBottom: 6,
        marginBottom: 6,
    },
    itemRowLast: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 6,
        marginBottom: 6,
    },
    itemName: {
        fontSize: 9,
        fontWeight: 'bold',
        lineHeight: 1.2,
        color: '#111827',
    },
    itemDesc: {
        fontSize: 8,
        lineHeight: 1.3,
        marginTop: 1,
        color: '#6B7280',
    },
    itemVal: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#374151',
    },

    /* ── Bottom Section (pushed down) ── */
    bottomWrapper: {
        marginTop: 20,
    },

    /* ── Totals + QR Row ── */
    totalsQrRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    qrCol: {
        paddingTop: 4,
        alignItems: 'center',
        width: 100,
    },
    qrBox: {
        width: 80,
        height: 80,
        marginBottom: 4,
    },
    qrImg: {
        width: '100%',
        height: '100%',
    },
    qrLabel: {
        fontSize: 6.5,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.25,
        color: '#6B7280',
    },
    totalsBox: {
        width: 200,
    },
    totalLine: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
        paddingBottom: 2,
    },
    totalLineBase: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 4,
        marginBottom: 6,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    totalValRed: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#DC2626',
    },
    totalLabel: {
        fontSize: 8.5,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        color: '#4B5563',
    },
    totalVal: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#111827',
    },
    grandTotalLine: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 6,
        paddingTop: 8,
        borderTopWidth: 1.5,
        borderTopColor: '#111827',
    },
    grandTotalLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        color: '#111827',
        letterSpacing: 0.5,
    },
    grandTotalVal: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#0039f5', // Neo Cargo corporate blue accent on final total
    },

    /* ── Terms Block ── */
    termsWrapper: {
        marginTop: 'auto',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        paddingTop: 12,
    },
    termsHeading: {
        fontSize: 9.5,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
        color: '#111827',
    },
    termsText: {
        fontSize: 7.5,
        lineHeight: 1.4,
        marginBottom: 3,
        color: '#4B5563',
    },

    /* ── Footer ── */
    footerGrid: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        paddingTop: 8,
        marginTop: 16,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    footerColLeft: {
        flex: 2,
        alignItems: 'flex-start',
    },
    footerColCenter: {
        flex: 2,
        alignItems: 'flex-start',
    },
    footerColRight: {
        flex: 1,
        alignItems: 'flex-end',
    },
    footerText: {
        fontSize: 7.5,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        color: '#4B5563',
    },
    footerTextLight: {
        fontSize: 7.5,
        textTransform: 'uppercase',
        color: '#9CA3AF',
        marginTop: 1,
    },
});
