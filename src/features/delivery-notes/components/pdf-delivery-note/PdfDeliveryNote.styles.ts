import { StyleSheet } from '@react-pdf/renderer';

export const getDeliveryNoteStyles = (isColor: boolean) => {
    const brandColor = isColor ? '#0039f5' : '#1f2937';
    const borderColor = '#9CA3AF';
    const darkBorder = '#111827';

    return StyleSheet.create({
        page: {
            padding: '24 24 20 24',
            backgroundColor: '#FFFFFF',
            color: '#111827',
            fontFamily: 'Helvetica',
            fontSize: 7,
        },
        
        // ── Header Layout (Symmetrical 2-Column Grid) ──
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 12,
        },
        headerLeft: {
            width: 170,
        },
        logoImg: {
            width: 115,
            height: 34,
            objectFit: 'contain',
            marginBottom: 4,
        },
        contactText: {
            fontSize: 6.5,
            color: '#4B5563',
            marginBottom: 1.5,
        },
        headerRight: {
            width: 130,
            alignItems: 'flex-end',
        },
        numberBox: {
            borderWidth: 1,
            borderColor: borderColor,
            borderRadius: 6,
            padding: '3 6',
            width: 125,
            alignItems: 'center',
            marginBottom: 5,
        },
        numberLabel: {
            fontSize: 6,
            color: '#6B7280',
            marginBottom: 1,
        },
        numberValue: {
            fontSize: 9.5,
            fontWeight: 'bold',
            color: '#111827',
        },
        dateBox: {
            borderWidth: 1,
            borderColor: darkBorder,
            borderRadius: 6,
            width: 125,
            alignItems: 'stretch',
        },
        dateBanner: {
            backgroundColor: darkBorder,
            borderTopLeftRadius: 4.5,
            borderTopRightRadius: 4.5,
            padding: '2.5 0',
            alignItems: 'center',
        },
        dateBannerText: {
            color: '#FFFFFF',
            fontSize: 6.5,
            fontWeight: 'bold',
        },
        dateValueBox: {
            borderBottomLeftRadius: 4.5,
            borderBottomRightRadius: 4.5,
            padding: '3.5 0',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
        },
        dateValue: {
            fontSize: 7.5,
            fontWeight: 'bold',
            color: '#111827',
        },

        // ── Retiro & Entrega (Symmetrical 48% Columns) ──
        addressSection: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 8,
        },
        addressCol: {
            width: '48.5%',
        },
        pillTitle: {
            backgroundColor: brandColor,
            color: '#FFFFFF',
            borderRadius: 10,
            padding: '3 10',
            fontSize: 7,
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: 6,
            alignSelf: 'flex-start',
        },
        fieldRow: {
            flexDirection: 'row',
            marginBottom: 3.5,
            borderBottomWidth: 0.5,
            borderBottomColor: '#E5E7EB',
            paddingBottom: 1.5,
            alignItems: 'center',
        },
        fieldLabel: {
            fontSize: 6.5,
            color: '#6B7280',
            width: 48,
        },
        fieldValue: {
            fontSize: 6.5,
            color: '#111827',
            flex: 1,
        },
        
        // ── Unidad Row ──
        unidadRow: {
            flexDirection: 'row',
            borderBottomWidth: 0.5,
            borderBottomColor: '#E5E7EB',
            paddingBottom: 2.5,
            marginBottom: 10,
            alignItems: 'center',
        },
        unidadLabel: {
            fontSize: 6.5,
            color: '#6B7280',
            width: 80,
        },
        unidadValue: {
            fontSize: 6.5,
            color: '#111827',
            flex: 1,
        },

        // ── Items Table (Structured Grid) ──
        tableWrapper: {
            borderWidth: 1,
            borderColor: borderColor,
            borderRadius: 6,
            overflow: 'hidden',
            marginBottom: 10,
            flex: 1,
            minHeight: 185,
        },
        tableHeader: {
            flexDirection: 'row',
            backgroundColor: brandColor,
            padding: '4 8',
            alignItems: 'center',
        },
        tableHeaderCell: {
            color: '#FFFFFF',
            fontSize: 7,
            fontWeight: 'bold',
        },
        colCant: {
            width: 52,
            borderRightWidth: 1,
            borderRightColor: '#FFFFFF',
            paddingRight: 4,
            textAlign: 'center',
        },
        colDesc: {
            flex: 1,
            paddingLeft: 8,
        },
        tableRow: {
            flexDirection: 'row',
            borderBottomWidth: 0.5,
            borderBottomColor: '#E5E7EB',
            padding: '3 8',
            minHeight: 14.5,
            alignItems: 'center',
        },
        tableCell: {
            fontSize: 6.5,
            color: '#111827',
        },
        cellCant: {
            width: 52,
            borderRightWidth: 0.5,
            borderRightColor: '#E5E7EB',
            paddingRight: 4,
            textAlign: 'center',
        },
        cellDesc: {
            flex: 1,
            paddingLeft: 8,
        },

        // ── Signatures (3 Equal Columns Grid) ──
        signatureSection: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: 8,
            marginBottom: 12,
        },
        signatureCol: {
            width: '31%',
            alignItems: 'center',
        },
        signatureLine: {
            width: '100%',
            borderTopWidth: 0.8,
            borderTopColor: '#6B7280',
            marginTop: 18,
            alignItems: 'center',
            paddingTop: 3,
        },
        signatureImg: {
            height: 26,
            width: 80,
            objectFit: 'contain',
            marginBottom: -16,
            zIndex: 5,
        },
        signatureLabel: {
            fontSize: 6,
            color: '#111827',
            textAlign: 'center',
        },
        signatureLabelBold: {
            fontSize: 6.5,
            fontWeight: 'bold',
            color: '#111827',
            textAlign: 'center',
        },
        signatureName: {
            fontSize: 6,
            color: '#6B7280',
            marginTop: 1,
            textAlign: 'center',
        },

        // ── Footer ──
        footer: {
            borderTopWidth: 0.5,
            borderTopColor: '#E5E7EB',
            paddingTop: 5,
            alignItems: 'center',
        },
        footerLogo: {
            width: 58,
            height: 16,
            objectFit: 'contain',
            marginBottom: 2,
        },
        footerLocation: {
            fontSize: 5.5,
            color: '#6B7280',
            marginBottom: 1.5,
        },
        footerPageType: {
            fontSize: 6.5,
            fontWeight: 'bold',
            color: brandColor,
            letterSpacing: 0.5,
        },
        footerPageTypeGray: {
            fontSize: 6.5,
            fontWeight: 'bold',
            color: '#4B5563',
            letterSpacing: 0.5,
        },
    });
};
