import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts } from '../theme'

// Port of the web StockBadge (tp4 frontend/src/components/ProductCard.jsx).
export default function StockBadge({ stock }) {
  if (stock == null) return null
  const n = Number(stock)
  if (n < 1)
    return (
      <Badge bg={colors.errorSoft} fg={colors.error} dot={colors.error} label="Out of stock" />
    )
  if (n <= 5)
    return <Badge bg={colors.warningSoft} fg={colors.warning} dot={colors.warning} label={`Only ${n} left`} />
  return <Badge bg={colors.successSoft} fg={colors.success} dot={colors.success} label="In stock" />
}

function Badge({ bg, fg, dot, label }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { fontSize: 11, fontWeight: '700', fontFamily: fonts.label },
})
