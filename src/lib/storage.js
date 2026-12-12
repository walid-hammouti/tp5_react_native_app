import AsyncStorage from '@react-native-async-storage/async-storage'

// AsyncStorage is the React Native equivalent of the web app's localStorage.
// Auth (`auth`) and carts (`cart:<userId>`) use the same keys/shapes as the
// TP4 web frontend, so the behaviour is identical — just persisted on-device.
export async function storageGet(key) {
  try {
    const raw = await AsyncStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function storageSet(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full/unavailable — the app still works in memory for the session.
  }
}

export async function storageRemove(key) {
  try {
    await AsyncStorage.removeItem(key)
  } catch {
    // ignore
  }
}
