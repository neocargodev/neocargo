import { StyleSheet } from '@react-pdf/renderer';

export const styles = StyleSheet.create({
    page: {
        padding: '20 20 15 20',
        backgroundColor: '#FFFFFF',
        color: '#111827',
        fontFamily: 'Helvetica',
        fontSize: 7,
    },
    
    // Header
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    headerLeft: {
        width: 180,
    },
    logoImg: {
        width: 120,
        height: 38,
        objectFit: 'contain',
        marginBottom: 4,
    },
    contactText: {
        fontSize: 6,
        color: '#374151',
        marginBottom: 1,
    },
    headerRight: {
        width: 140,
        alignItems: 'flex-end',
    },
    numberBox: {
        borderWidth: 1,
        borderColor: '#9CA3AF',
        borderRadius: 8,
        padding: '4 8',
        width: 130,
        alignItems: 'center',
        marginBottom: 6,
    },
    numberLabel: {
        fontSize: 6.5,
        color: '#4B5563',
        marginBottom: 1,
        textTransform: 'lowercase',
    },
    numberValue: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#111827',
    },
    dateBox: {
        borderWidth: 1,
        borderColor: '#111827',
        borderRadius: 8,
        width: 130,
        overflow: 'hidden',
        alignItems: 'stretch',
    },
    dateBanner: {
        backgroundColor: '#111827',
        padding: '2 0',
        alignItems: 'center',
    },
    dateBannerText: {
        color: '#FFFFFF',
        fontSize: 6.5,
        fontWeight: 'bold',
        textTransform: 'lowercase',
    },
    dateValueBox: {
        padding: '3 0',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    dateValue: {
        fontSize: 7.5,
        fontWeight: 'bold',
        color: '#111827',
    },

    // Retiro & Entrega Section
    addressSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    addressCol: {
        width: '48%',
    },
    pillTitle: {
        backgroundColor: '#0039f5',
        color: '#FFFFFF',
        borderRadius: 12,
        padding: '3 8',
        fontSize: 7,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 5,
        textTransform: 'lowercase',
        alignSelf: 'flex-start',
    },
    fieldRow: {
        flexDirection: 'row',
        marginBottom: 3,
        borderBottomWidth: 0.5,
        borderBottomColor: '#D1D5DB',
        paddingBottom: 1,
    },
    fieldLabel: {
        fontSize: 6.5,
        color: '#4B5563',
        width: 45,
    },
    fieldValue: {
        fontSize: 6.5,
        color: '#111827',
        flex: 1,
    },
    
    // Unidad Row (Spans full width)
    unidadRow: {
        flexDirection: 'row',
        borderBottomWidth: 0.5,
        borderBottomColor: '#D1D5DB',
        paddingBottom: 2,
        marginBottom: 8,
    },
    unidadLabel: {
        fontSize: 6.5,
        color: '#4B5563',
        width: 75,
    },
    unidadValue: {
        fontSize: 6.5,
        color: '#111827',
        flex: 1,
    },

    // Table
    tableWrapper: {
        borderWidth: 1,
        borderColor: '#9CA3AF',
        borderRadius: 8,
        overflow: 'hidden',
        marginBottom: 8,
        flex: 1, // Let the table occupy the remaining vertical space
        minHeight: 180,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#0039f5',
        padding: '4 8',
    },
    tableHeaderCell: {
        color: '#FFFFFF',
        fontSize: 7,
        fontWeight: 'bold',
        textTransform: 'lowercase',
    },
    colCant: {
        width: 50,
        borderRightWidth: 1,
        borderRightColor: '#FFFFFF',
        paddingRight: 4,
    },
    colDesc: {
        flex: 1,
        paddingLeft: 6,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 0.5,
        borderBottomColor: '#E5E7EB',
        padding: '3 8',
        minHeight: 14,
        alignItems: 'center',
    },
    tableCell: {
        fontSize: 6.5,
        color: '#111827',
    },
    cellCant: {
        width: 50,
        borderRightWidth: 0.5,
        borderRightColor: '#E5E7EB',
        paddingRight: 4,
        textAlign: 'center',
    },
    cellDesc: {
        flex: 1,
        paddingLeft: 6,
    },

    // Signatures
    signatureSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 10,
        marginBottom: 10,
    },
    signatureCol: {
        width: '31%',
        alignItems: 'center',
    },
    signatureLine: {
        width: '100%',
        borderTopWidth: 0.8,
        borderTopColor: '#4B5563',
        marginTop: 20, // Space for signature drawing
        alignItems: 'center',
        paddingTop: 3,
    },
    signatureImg: {
        height: 25,
        width: 80,
        objectFit: 'contain',
        marginBottom: -15, // Overlay signature on top of the line
        zIndex: 5,
    },
    signatureLabel: {
        fontSize: 6,
        fontWeight: 'bold',
        color: '#111827',
        textAlign: 'center',
        textTransform: 'lowercase',
    },
    signatureName: {
        fontSize: 6,
        color: '#4B5563',
        marginTop: 1,
        textAlign: 'center',
    },

    // Footer
    footer: {
        borderTopWidth: 0.5,
        borderTopColor: '#D1D5DB',
        paddingTop: 4,
        alignItems: 'center',
    },
    footerLogo: {
        width: 60,
        height: 18,
        objectFit: 'contain',
        marginBottom: 2,
    },
    footerLocation: {
        fontSize: 5.5,
        color: '#4B5563',
        marginBottom: 1,
    },
    footerPageType: {
        fontSize: 6.5,
        fontWeight: 'bold',
        color: '#0039f5',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    footerPageTypeGray: {
        fontSize: 6.5,
        fontWeight: 'bold',
        color: '#6B7280',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
