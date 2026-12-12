import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { colors, radius } from '../theme'

// Pulsing placeholder blocks (mobile equivalent of the web animate-pulse
// skeletons) shown while products/detail data load from the API.
function Pulse({ style }) {
  const opacity = useRef(new Animated.Value(0.45)).current
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ])
    )
    animation.start()
    return () => animation.stop()
  }, [opacity])
  return <Animated.View style={[styles.block, { opacity }, style]} />
}

export function ProductCardSkeleton() {
  return (
    <View style={styles.card}>
      <Pulse style={styles.image} />
      <View style={styles.body}>
        <Pulse style={[styles.line, { width: '85%' }, { height: 14 }]} />
        <Pulse style={[styles.line, { width: '60%' }]} />
        <View style={styles.row}>
          <Pulse style={[styles.line, { width: 70, height: 20, borderRadius: 999 }]} />
          <Pulse style={[styles.line, { width: 92, height: 34, borderRadius: radius.sm }]} />
        </View>
      </View>
    </View>
  )
}

export function DetailSkeleton() {
  return (
    <View>
      <Pulse style={[styles.line, { width: 150, height: 14 }]} />
      <Pulse style={styles.heroImage} />
      <Pulse style={[styles.line, { width: '70%', height: 24 }]} />
      <Pulse style={[styles.line, { width: '45%' }]} />
      <Pulse style={[styles.line, { width: '100%', height: 16 }]} />
      <Pulse style={[styles.line, { width: '80%', height: 16 }]} />
      <Pulse style={[styles.line, { width: 120, height: 28 }]} />
      <Pulse style={[styles.line, { width: '100%', height: 52, borderRadius: radius.md }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.surfaceAlt },
  card: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  image: { height: 132 },
  body: { padding: 13, gap: 9 },
  line: { height: 12, borderRadius: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  heroImage: { height: 260, borderRadius: radius.lg, marginVertical: 16 },
})
