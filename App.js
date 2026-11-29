import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const IVA_RATE = 0.15;

const formatCurrency = (value) => {
  if (!Number.isFinite(value) || value < 0) {
    return '$0.00';
  }
  return `$${value.toFixed(2)}`;
};

export default function App() {
  const [nombreProducto, setNombreProducto] = useState('');
  const [precioTexto, setPrecioTexto] = useState('');
  const [cantidad, setCantidad] = useState(1);

  const handlePrecioChange = (text) => {
    // Permite números decimales con punto o coma y evita signos negativos
    const normalizado = text.replace(',', '.').replace(/[^0-9.]/g, '');
    const partes = normalizado.split('.');
    const limpio = partes.length > 2 ? `${partes[0]}.${partes.slice(1).join('')}` : normalizado;
    setPrecioTexto(limpio);
  };

  const handleIncrementar = () => {
    setCantidad((prev) => Math.max(1, prev + 1));
  };

  const handleDisminuir = () => {
    setCantidad((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleNuevaCompra = () => {
    setNombreProducto('');
    setPrecioTexto('');
    setCantidad(1);
  };

  // Validación del precio unitario
  const precioNumerico = parseFloat(precioTexto);
  const tieneTextoPrecio = precioTexto.trim().length > 0;
  const esPrecioValido = tieneTextoPrecio && Number.isFinite(precioNumerico) && precioNumerico > 0;

  let mensajeValidacion = '';
  if (tieneTextoPrecio && (!Number.isFinite(precioNumerico) || precioNumerico <= 0)) {
    mensajeValidacion = 'Ingrese un precio unitario numérico mayor a $0.00.';
  }

  const cantidadSegura = Math.max(1, Math.floor(Number(cantidad) || 1));
  const precioValidoSeguro = esPrecioValido ? precioNumerico : 0;

  const subtotal = Number.isFinite(precioValidoSeguro * cantidadSegura)
    ? precioValidoSeguro * cantidadSegura
    : 0;
  const iva = Number.isFinite(subtotal * IVA_RATE) ? subtotal * IVA_RATE : 0;
  const total = Number.isFinite(subtotal + iva) ? subtotal + iva : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Encabezado */}
          <View style={styles.header}>
            <View style={styles.headerBadgeRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="bag-handle" size={22} color="#38BDF8" />
              </View>
              <View style={styles.headerTextGroup}>
                <Text style={styles.appTitle}>Smart Shopping</Text>
                <Text style={styles.appSubtitle}>Calculadora de compra con IVA (15%)</Text>
              </View>
            </View>
          </View>

          {/* Tarjeta: Información del producto */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="pricetag-outline" size={20} color="#0284C7" />
              <Text style={styles.cardTitle}>Información del producto</Text>
            </View>

            <Text style={styles.label}>Nombre del producto</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="cube-outline" size={19} color="#64748B" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Ej. Audífonos inalámbricos"
                placeholderTextColor="#94A3B8"
                value={nombreProducto}
                onChangeText={setNombreProducto}
                returnKeyType="next"
              />
              {nombreProducto.length > 0 && (
                <TouchableOpacity
                  onPress={() => setNombreProducto('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.label}>Precio unitario ($)</Text>
            <View
              style={[
                styles.inputWrapper,
                mensajeValidacion ? styles.inputErrorBorder : null,
              ]}
            >
              <Text style={styles.currencyPrefix}>$</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                value={precioTexto}
                onChangeText={handlePrecioChange}
                keyboardType="decimal-pad"
                returnKeyType="done"
              />
            </View>

            {mensajeValidacion ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.errorText}>{mensajeValidacion}</Text>
              </View>
            ) : (
              <Text style={styles.helperText}>
                Ingresa un monto mayor a $0.00 para calcular el total automáticamente.
              </Text>
            )}

            {/* Selector de cantidad */}
            <Text style={[styles.label, styles.cantidadLabelTop]}>Cantidad</Text>
            <View style={styles.cantidadContainer}>
              <TouchableOpacity
                style={[
                  styles.qtyButton,
                  cantidadSegura <= 1 ? styles.qtyButtonDisabled : styles.qtyButtonActive,
                ]}
                onPress={handleDisminuir}
                disabled={cantidadSegura <= 1}
                activeOpacity={0.75}
              >
                <Ionicons
                  name="remove"
                  size={22}
                  color={cantidadSegura <= 1 ? '#94A3B8' : '#0F172A'}
                />
              </TouchableOpacity>

              <View style={styles.qtyDisplay}>
                <Text style={styles.qtyNumber}>{cantidadSegura}</Text>
                <Text style={styles.qtyUnit}>
                  {cantidadSegura === 1 ? 'unidad' : 'unidades'}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.qtyButton, styles.qtyButtonPrimary]}
                onPress={handleIncrementar}
                activeOpacity={0.75}
              >
                <Ionicons name="add" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Tarjeta: Resumen y desglose */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="receipt-outline" size={20} color="#0284C7" />
              <Text style={styles.cardTitle}>Resumen de compra</Text>
            </View>

            {nombreProducto.trim().length > 0 && (
              <View style={styles.productBanner}>
                <Ionicons name="checkmark-circle" size={17} color="#0284C7" />
                <Text style={styles.productBannerText} numberOfLines={1}>
                  {nombreProducto.trim()}
                </Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Precio unitario</Text>
              <Text style={styles.summaryValue}>{formatCurrency(precioValidoSeguro)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Cantidad</Text>
              <Text style={styles.summaryValue}>{cantidadSegura}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>IVA (15%)</Text>
              <Text style={styles.summaryValue}>{formatCurrency(iva)}</Text>
            </View>

            {/* Sección destacada para el Total */}
            <View style={styles.totalBox}>
              <View>
                <Text style={styles.totalCaption}>TOTAL A PAGAR</Text>
                <Text style={styles.totalSubCaption}>Incluye 15% de IVA</Text>
              </View>
              <Text style={styles.totalAmount}>{formatCurrency(total)}</Text>
            </View>
          </View>

          {/* Botón Nueva compra */}
          <TouchableOpacity
            style={styles.resetButton}
            onPress={handleNuevaCompra}
            activeOpacity={0.82}
          >
            <Ionicons name="refresh-circle" size={22} color="#FFFFFF" />
            <Text style={styles.resetButtonText}>Nueva compra</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  flexOne: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  headerTextGroup: {
    flex: 1,
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  appSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginLeft: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  cantidadLabelTop: {
    marginTop: 14,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  inputErrorBorder: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    marginBottom: 6,
  },
  inputIcon: {
    marginRight: 10,
  },
  currencyPrefix: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0284C7',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    paddingVertical: 8,
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: -4,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
    flex: 1,
  },
  cantidadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  qtyButton: {
    width: 46,
    height: 46,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyButtonActive: {
    backgroundColor: '#E2E8F0',
  },
  qtyButtonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  qtyButtonPrimary: {
    backgroundColor: '#0284C7',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  qtyDisplay: {
    alignItems: 'center',
  },
  qtyNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  qtyUnit: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  productBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 12,
    gap: 8,
  },
  productBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '700',
  },
  totalBox: {
    marginTop: 14,
    backgroundColor: '#0284C7',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 5,
  },
  totalCaption: {
    fontSize: 12,
    fontWeight: '800',
    color: '#E0F2FE',
    letterSpacing: 0.8,
  },
  totalSubCaption: {
    fontSize: 11,
    color: '#BAE6FD',
    marginTop: 2,
  },
  totalAmount: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  resetButton: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});