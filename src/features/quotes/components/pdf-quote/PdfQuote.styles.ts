import { StyleSheet } from '@react-pdf/renderer';

export const styles = StyleSheet.create({
    page: {
        padding: '12 24 8 24',
        backgroundColor: '#F0F0F0',
        color: '#131313',
        fontFamily: 'Helvetica',
    },

    /* ── Main Header (MAC ESTUDIOS) ── */
    fixedHeader: {
        marginBottom: 16,
    },
    mainLogoWrapper: {
        marginBottom: 20,
        width: '100%',
    },
    mainLogoText: {
        fontSize: 65,
        fontWeight: 'bold',
        color: '#e1021f',
        letterSpacing: 1,
        lineHeight: 1,
        width: '100%',
        textAlign: 'left',
    },

    /* ── 3-Column Info Grid ── */
    topGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#131313',
        paddingBottom: 10,
    },
    topGridCol1: {
        alignItems: 'flex-start',
    },
    topGridCol2: {
        alignItems: 'flex-start',
    },
    topGridCol3: {
        alignItems: 'flex-end',
    },
    // font-semibold text-sm ≈ 10pt semibold
    textSemiboldSm: { fontSize: 9, fontWeight: 'bold', lineHeight: 1.3, letterSpacing: -0.25 },
    // text-red-600
    textRed: { color: '#e1021f' },
    // font-medium text-xs ≈ 9pt semibold, black
    textMediumXs: { fontSize: 9, fontWeight: 'bold', lineHeight: 1.3, marginTop: 2, color: '#131313', textTransform: 'uppercase' },

    /* ── Project Block ── */
    projectBlock: {
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#131313',
        paddingBottom: 16,
    },
    // text-lg font-bold ≈ 14pt bold
    projectTitle: { fontSize: 14, fontWeight: 'bold', letterSpacing: -0.5, textTransform: 'uppercase', color: '#111827', marginBottom: 6 },
    // text-xs font-medium ≈ 9pt normal, gray-700
    projectDesc: { fontSize: 9, lineHeight: 1.4, color: '#374151' },

    /* ── Line Items ── */
    itemsWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: '#131313',
        paddingBottom: 20,
        marginBottom: 16,
    },
    // Section title: text-base font-bold red ≈ 12pt
    sectionTitle: { fontSize: 12, fontWeight: 'bold', color: '#e1021f', textTransform: 'uppercase', letterSpacing: -0.5, marginBottom: 10, marginTop: 20 },
    // Item row
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 0.5,
        borderBottomColor: '#D1D5DB',
        paddingBottom: 6,
        marginBottom: 6,
    },
    itemRowLast: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 6,
        marginBottom: 6,
    },
    colDesc: { flex: 6, paddingRight: 10 },
    colDescOnly: { flex: 1, paddingRight: 10 },
    colQty: { flex: 2, textAlign: 'center' },
    colPrice: { flex: 2, textAlign: 'right' },
    colTotal: { flex: 2, textAlign: 'right' },
    // text-sm font-semibold ≈ 10pt bold (Helvetica doesn't have semibold)
    itemName: { fontSize: 10, fontWeight: 'bold', lineHeight: 1.2, letterSpacing: -0.25 },
    // text-xs font-medium gray-600
    itemDesc: { fontSize: 9, lineHeight: 1.3, marginTop: 2, color: '#4B5563' },
    // Values
    itemVal: { fontSize: 10, fontWeight: 'bold', letterSpacing: -0.25 },

    /* ── Bottom Wrapper (pushes down) ── */
    bottomWrapper: {
        marginTop: 30,
    },

    /* ── Totals + QR row ── */
    totalsQrRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 20,
    },
    // QR col (left)
    qrCol: {
        paddingBottom: 4,
    },
    qrBox: {
        width: 120,
        height: 120,
        marginBottom: 4,
    },
    qrImg: { width: '100%', height: '100%' },
    // text-[11px] font-semibold gray-700
    qrLabel: { fontSize: 7, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: -0.25, color: '#374151' },
    // Totals col (right)
    totalsBox: {
        width: 180,
    },
    totalLine: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    totalLineBase: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 6,
        marginBottom: 8,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#e1021f',
    },
    totalValRed: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#e1021f',
    },
    // font-semibold text-sm ≈ 10pt
    totalLabel: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
    totalVal: { fontSize: 10, fontWeight: 'bold' },
    grandTotalLine: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 6,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#131313',
    },
    // text-lg font-bold red ≈ 13pt
    grandTotalLabel: { fontSize: 13, fontWeight: 'bold', letterSpacing: -0.5, color: '#e1021f' },
    grandTotalVal: { fontSize: 13, fontWeight: 'bold', letterSpacing: -0.5, color: '#e1021f' },

    /* ── Terms block ── */
    termsWrapper: {
        marginTop: 'auto',
        borderTopWidth: 1,
        borderTopColor: '#131313',
        paddingTop: 16,
    },
    // text-base font-bold ≈ 12pt
    termsHeading: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: -0.5, marginBottom: 10, color: '#111827' },
    // text-xs font-medium gray-800 ≈ 9pt
    termsText: { fontSize: 9, lineHeight: 1.4, marginBottom: 4, color: '#1F2937' },

    /* ── Footer ── */
    footerGrid: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#131313',
        paddingTop: 10,
        marginTop: 20,
        justifyContent: 'space-between',
    },
    footerColLeft: { flex: 1, alignItems: 'flex-start' },
    footerColCenter: { flex: 1, alignItems: 'flex-start' },
    footerColRight: { flex: 1, alignItems: 'flex-end' },
    // text-xs font-semibold ≈ 9pt
    footerText: { fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: -0.25, marginBottom: 3 },
    // font-medium gray-600
    footerTextLight: { fontSize: 9, textTransform: 'uppercase', letterSpacing: -0.25, marginBottom: 3, color: '#4B5563', marginTop: 2 },
});
