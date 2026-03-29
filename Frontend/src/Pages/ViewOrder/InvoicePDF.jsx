// InvoicePDF.jsx
import React from 'react';
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
} from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 11,
    fontFamily: 'Helvetica',
    lineHeight: 1.4,
  },
  header: {
    marginBottom: 20,
    borderBottom: 2,
    borderBottomColor: '#10b981',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 10,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#374151',
    backgroundColor: '#f3f4f6',
    padding: 5,
    borderRadius: 3,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  label: {
    fontWeight: 'bold',
    color: '#4b5563',
    marginRight: 10,
    width: '40%',
  },
  value: {
    color: '#374151',
    width: '60%',
  },
  table: {
    marginTop: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tableCell: {
    flex: 1,
    textAlign: 'left',
  },
  tableCellRight: {
    flex: 1,
    textAlign: 'right',
  },
  priceSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f9fafb',
    borderRadius: 5,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    paddingVertical: 2,
  },
  priceLabel: {
    color: '#4b5563',
  },
  priceValue: {
    color: '#374151',
  },
  discountText: {
    color: '#059669',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#d1d5db',
    fontWeight: 'bold',
  },
  grandTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#10b981',
    fontWeight: 'bold',
    fontSize: 13,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 9,
    color: '#6b7280',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 10,
  },
  itemsTable: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  itemsHeader: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    padding: 8,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  itemsRow: {
    flexDirection: 'row',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
});

const InvoicePDF = ({ order }) => {
  const formatCurrency = (amount) => {
    return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>INVOICE</Text>
          <Text style={styles.subtitle}>Order #{order.id} • {formatDate(order.orderDate)}</Text>
        </View>

        {/* Order & Customer Info */}
        <View style={styles.row}>
          <View style={{ width: '50%' }}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Information</Text>
              <View style={styles.row}>
                <Text style={styles.label}>Order ID:</Text>
                <Text style={styles.value}>#{order.id}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Order Date:</Text>
                <Text style={styles.value}>{formatDate(order.orderDate)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Status:</Text>
                <Text style={styles.value}>{order.status.toUpperCase()}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Payment Method:</Text>
                <Text style={styles.value}>{order.paymentMethod}</Text>
              </View>
            </View>
          </View>
          
          <View style={{ width: '50%' }}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customer Information</Text>
              <View style={styles.row}>
                <Text style={styles.label}>Name:</Text>
                <Text style={styles.value}>{order.customerName}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Phone:</Text>
                <Text style={styles.value}>{order.customerPhone}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Address:</Text>
                <Text style={styles.value}>{order.deliveryAddress}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Shipping Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Information</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Shipping Method:</Text>
            <Text style={styles.value}>{order.shippingMethod}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Tracking Number:</Text>
            <Text style={styles.value}>{order.trackingNumber || 'N/A'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Carrier:</Text>
            <Text style={styles.value}>{order.carrier || 'Standard'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Estimated Delivery:</Text>
            <Text style={styles.value}>{order.estimatedDelivery || 'N/A'}</Text>
          </View>
        </View>

        {/* Price Breakdown - Table Format */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          
          <View style={styles.table}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, { flex: 2 }]}>Description</Text>
              <Text style={styles.tableCellRight}>Amount</Text>
            </View>
            
            {/* Original Price */}
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { flex: 2 }]}>Original Price</Text>
              <Text style={styles.tableCellRight}>{formatCurrency(order.subtotal)}</Text>
            </View>
            
            {/* Product Discount */}
            {order.productDiscount > 0 && (
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>Product Discount</Text>
                <Text style={[styles.tableCellRight, styles.discountText]}>
                  -{formatCurrency(order.productDiscount)}
                </Text>
              </View>
            )}
            
            {/* Coupon Discount */}
            {order.couponDiscount > 0 && (
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>
                  Coupon Discount {order.couponCode ? `(${order.couponCode})` : ''}
                </Text>
                <Text style={[styles.tableCellRight, styles.discountText]}>
                  -{formatCurrency(order.couponDiscount)}
                </Text>
              </View>
            )}
            
            {/* Subtotal after discount */}
            {(order.productDiscount > 0 || order.couponDiscount > 0) && (
              <View style={[styles.tableRow, { backgroundColor: '#f9fafb' }]}>
                <Text style={[styles.tableCell, { flex: 2 }]}>Subtotal After Discounts</Text>
                <Text style={styles.tableCellRight}>
                  {formatCurrency(order.subtotalAfterDiscount || (order.subtotal - (order.productDiscount || 0) - (order.couponDiscount || 0)))}
                </Text>
              </View>
            )}
            
            {/* Shipping */}
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { flex: 2 }]}>
                Shipping {order.shippingMethod ? `(${order.shippingMethod})` : ''}
              </Text>
              <Text style={styles.tableCellRight}>
                {order.shipping > 0 ? formatCurrency(order.shipping) : 'FREE'}
              </Text>
            </View>
            
            {/* Delivery Charge */}
            {order.deliveryCharge > 0 && (
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>Delivery Charge</Text>
                <Text style={styles.tableCellRight}>{formatCurrency(order.deliveryCharge)}</Text>
              </View>
            )}
            
            {/* Tax */}
            {order.tax > 0 && (
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>Tax</Text>
                <Text style={styles.tableCellRight}>{formatCurrency(order.tax)}</Text>
              </View>
            )}
            
            {/* Total Discount */}
            {(order.productDiscount > 0 || order.couponDiscount > 0) && (
              <View style={[styles.tableRow, { backgroundColor: '#f0fdf4' }]}>
                <Text style={[styles.tableCell, { flex: 2, fontWeight: 'bold' }]}>Total Discount</Text>
                <Text style={[styles.tableCellRight, { fontWeight: 'bold', color: '#059669' }]}>
                  -{formatCurrency(order.totalDiscount || (order.productDiscount + order.couponDiscount))}
                </Text>
              </View>
            )}
            
            {/* Grand Total */}
            <View style={[styles.tableRow, { backgroundColor: '#d1fae5', borderTopWidth: 2, borderTopColor: '#10b981' }]}>
              <Text style={[styles.tableCell, { flex: 2, fontWeight: 'extrabold', fontSize: 12 }]}>GRAND TOTAL</Text>
              <Text style={[styles.tableCellRight, { fontWeight: 'extrabold', fontSize: 12, color: '#065f46' }]}>
                {formatCurrency(order.totalAmount)}
              </Text>
            </View>
          </View>
        </View>

        {/* Additional Information */}
        <View style={[styles.section, { marginTop: 20 }]}>
          <Text style={styles.sectionTitle}>Additional Information</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Return Policy:</Text>
            <Text style={styles.value}>{order.returnPolicy}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Warranty:</Text>
            <Text style={styles.value}>{order.warranty}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your purchase!</Text>
          <Text>For any queries, please contact customer support.</Text>
          <Text>Invoice generated on {formatDate(new Date().toISOString())}</Text>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDF;
