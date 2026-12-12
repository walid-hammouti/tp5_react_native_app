import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, fonts, radius } from '../theme'

// The - qty + stepper used on the product page and in the cart.
export default function QuantityStepper({ qty, stock, onChange, small = false }) {
  const outOfStock = stock != null && Number(stock) < 1
  const atMax = stock != null && qty >= Number(stock)
  const btnSize = small ? 32 : 40

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => onChange(qty - 1)}
        disabled={qty <= 1 || outOfStock}
        accessibilityLabel="Decrease quantity"
        style={[styles.btn, { width: btnSize, height: btnSize }, (qty <= 1 || outOfStock) && styles.btnDisabled]}
      >
        <Ionicons name="remove" size={18} color={colors.primary} />
      </Pressable>
      <Text style={[styles.value, small && styles.valueSmall]}>{qty}</Text>
      <Pressable
        onPress={() => onChange(qty + 1)}
        disabled={atMax || outOfStock}
        accessibilityLabel="Increase quantity"
        style={[styles.btn, { width: btnSize, height: btnSize }, (atMax || outOfStock) && styles.btnDisabled]}
      >
        <Ionicons name="add" size={18} color={colors.primary} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.pill,
    padding: 4,
    alignSelf: 'flex-start',
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  btnDisabled: { opacity: 0.35 },
  value: { minWidth: 34, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text, fontFamily: fonts.label },
  valueSmall: { fontSize: 14, minWidth: 26 },
})
