import { StyleSheet } from '@react-pdf/renderer';

export const getDeliveryNoteStyles = (isColor: boolean) => {
    const brandColor = isColor ? '#0039f5' : '#1f2937';
    const borderColor = '#9CA3AF';
    const darkBorder = '#111827';

    return StyleSheet.create({
        page: {
            padding: '0 0 0 0',
            backgroundColor: '#FFFFFF',
            color: '#111827',
            fontFamily: 'Helvetica',
            fontSize: 7,
            position: 'relative',
        },

        // ── Decorative Top & Bottom Stripes ──
        topStripe: {
            width: '100%',
            height: 10,
            objectFit: 'fill',
            marginBottom: 10,
        },
        bottomStripe: {
            width: '100%',
            height: 8,
            objectFit: 'fill',
            marginTop: 4,
            marginBottom: 6,
        },

        // ── Main Page Content Wrapper with Margins ──
        pageContent: {
            padding: '0 24 0 24',
            flex: 1,
            justifyContent: 'space-between',
        },

        // ── Header Layout (Symmetrical 2-Column Grid) ──
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 8,
        },
        headerLeft: {
            width: 175,
        },
        logoImg: {
            width: 115,
            height: 32,
            objectFit: 'contain',
            marginBottom: 4,
        },
        contactRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 2.5,
        },
        contactIcon: {
            width: 11,
            height: 11,
            objectFit: 'contain',
            marginRight: 4,
        },
        contactText: {
            fontSize: 6.5,
            color: '#374151',
            fontWeight: 'normal',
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

        // ── Retiro & Entrega (Symmetrical 48.5% Columns) ──
        addressSection: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 6,
        },
        addressCol: {
            width: '48.5%',
        },
        pillTitle: {
            backgroundColor: brandColor,
            color: '#FFFFFF',
            borderRadius: 10,
            padding: '2.5 10',
            fontSize: 7,
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: 5,
            alignSelf: 'flex-start',
        },
        fieldRow: {
            flexDirection: 'row',
            marginBottom: 3,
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
            paddingBottom: 2,
            marginBottom: 8,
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
            marginBottom: 8,
            flex: 1,
            minHeight: 180,
        },
        tableHeader: {
            flexDirection: 'row',
            backgroundColor: brandColor,
            padding: '3.5 8',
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
            padding: '2.5 8',
            minHeight: 14,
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
            marginTop: 6,
            marginBottom: 8,
        },
        signatureCol: {
            width: '31%',
            alignItems: 'center',
        },
        signatureLine: {
            width: '100%',
            borderTopWidth: 0.8,
            borderTopColor: '#6B7280',
            marginTop: 16,
            alignItems: 'center',
            paddingTop: 3,
        },
        signatureImg: {
            height: 26,
            width: 80,
            objectFit: 'contain',
            marginBottom: -15,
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
            alignItems: 'center',
            paddingBottom: 14,
        },
        footerLogo: {
            width: 75,
            height: 20,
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
