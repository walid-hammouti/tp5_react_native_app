// Design tokens — Blue-grey + teal palette (user-provided):
//   blue-grey-50 #ECEFF1 · 100 #CFD8DC · 200 #B0BEC5 · 300 #90A4AE
//   400 #78909C · 500 #607D8B · 600 #546E7A · 700 #455A64 · 800 #37474F · 900 #263238
//   teal-100 #B2DFDB · teal-300 #4DB6AC · teal-400 #26A69A · teal-600 #00897B
//   success #4CAF7A · warning #F2A93B · error #D9534F · info #5B9BD5
// Typography/shapes retained from the Stitch design system
// (Outfit + AR One Sans, 16px cards / 12px buttons / pill chips).
export const colors = {
  // Surfaces
  bg: '#F7F7F7', // gray-50 canvas
  surface: '#ECEFF1', // blue-grey-50 (inputs, chips, soft fills)
  surfaceAlt: '#CFD8DC', // blue-grey-100 (skeletons, tracks, badges)
  surfaceContainer: '#ECEFF1',
  card: '#FFFFFF',
  border: '#B0BEC5', // blue-grey-200 (hairline borders)
  borderSoft: '#CFD8DC', // blue-grey-100

  // Ink / dark surfaces
  ink: '#263238', // blue-grey-900
  primary: '#263238', // blue-grey-900 (hero, avatar)
  primaryHover: '#37474F', // blue-grey-800

  // Teal accent (primary actions, active states)
  accent: '#00897B', // teal-600
  accentHover: '#00796B', // teal-600 darkened for pressed/active text
  accentDark: '#00796B',
  accentSoft: '#B2DFDB', // teal-100
  accentLight: '#B2DFDB',
  bronzeLight: '#B2DFDB', // legacy alias (teal-100)

  // Text
  text: '#263238', // blue-grey-900
  textMuted: '#546E7A', // blue-grey-600
  textFaint: '#78909C', // blue-grey-400

  // Status
  success: '#4CAF7A',
  successSoft: '#E6F4EC',
  successBorder: '#A9DCC0',
  warning: '#F2A93B',
  warningSoft: '#FDF0DC',
  warningBorder: '#F5D9A8',
  error: '#D9534F',
  errorSoft: '#FBE9E8',
  errorBorder: '#F0C4C1',
  info: '#5B9BD5',
  infoSoft: '#EAF2FA',
  infoBorder: '#BCD6EF',

  placeholder: '#ECEFF1', // blue-grey-50
}

// Font families loaded in src/app/_layout.js via useFonts
// (keys must match the @expo-google-fonts export names).
export const fonts = {
  display: 'Outfit_700Bold', // headlines, prices
  headline: 'Outfit_600SemiBold', // screen titles, section heads
  title: 'Outfit_600SemiBold', // card titles, names
  label: 'Outfit_600SemiBold', // buttons, chips, badges, tabs
  labelMedium: 'Outfit_500Medium',
  body: 'AROneSans_400Regular', // descriptions, hints, metadata
  bodyMedium: 'AROneSans_500Medium',
  mono: 'SourceCodePro_500Medium', // backend URL / technical text
}

// Shape scale: cards 16, buttons/inputs 12, pills full.
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 }

// Soft ambient shadow on cards / nav bar.
export const shadow = {
  shadowColor: '#263238',
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
}
