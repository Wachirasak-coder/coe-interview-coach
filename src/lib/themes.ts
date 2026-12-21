// UI themes inspired by the look of popular apps. Colours and shapes only:
// no logos or brand assets are used.

export type ThemeId =
  | 'coral' | 'facebook' | 'instagram' | 'gemini' | 'claude'
  | 'canva' | 'chatgpt' | 'netflix' | 'prime'

export type Mode = 'light' | 'dark' | 'system'

interface Palette {
  primary: string
  primaryHover: string
  primaryGradient: string
  onPrimary: string
  surface: string
  surfaceAlt: string
  border: string
  text: string
  textMuted: string
  homeGradientEnd: string
  headerBg: string
}

export interface ThemeDef {
  id: ThemeId
  name: string
  desc: string
  /** themes that only make sense on a dark background */
  forceDark?: boolean
  radiusCard: string
  radiusBtn: string
  fontBody: string
  fontHeading: string
  light: Palette
  dark: Palette
}

const THAI_SANS = "'Noto Sans Thai', 'Sarabun', sans-serif"

export const THEMES: ThemeDef[] = [
  {
    id: 'canva',
    name: 'Canva',
    desc: 'ค่าเริ่มต้น · ไล่สีฟ้าเทอร์ควอยซ์ถึงม่วง',
    radiusCard: '12px',
    radiusBtn: '8px',
    fontBody: THAI_SANS,
    fontHeading: THAI_SANS,
    light: {
      primary: '#8B3DFF', primaryHover: '#7731E8',
      primaryGradient: 'linear-gradient(90deg, #00C4CC 0%, #7D2AE8 100%)', onPrimary: '#FFFFFF',
      surface: '#FFFFFF', surfaceAlt: '#F2F3F5', border: '#E0E1E6',
      text: '#0D1216', textMuted: '#5B6474', homeGradientEnd: '#EEE6FF', headerBg: '#FFFFFF',
    },
    dark: {
      primary: '#A570FF', primaryHover: '#B78BFF',
      primaryGradient: 'linear-gradient(90deg, #00C4CC 0%, #7D2AE8 100%)', onPrimary: '#FFFFFF',
      surface: '#18191B', surfaceAlt: '#0E0F11', border: '#2E3034',
      text: '#F1F2F4', textMuted: '#A3A9B4', homeGradientEnd: '#221838', headerBg: '#18191B',
    },
  },
  {
    id: 'coral',
    name: 'Coral Stay',
    desc: 'ขาวอบอุ่น ปุ่มสีปะการัง',
    radiusCard: '16px',
    radiusBtn: '10px',
    fontBody: THAI_SANS,
    fontHeading: THAI_SANS,
    light: {
      primary: '#FF385C', primaryHover: '#E00B41',
      primaryGradient: 'linear-gradient(90deg, #E61E4D 0%, #D70466 100%)', onPrimary: '#FFFFFF',
      surface: '#FFFFFF', surfaceAlt: '#F7F7F7', border: '#DDDDDD',
      text: '#222222', textMuted: '#717171', homeGradientEnd: '#FFF1F3', headerBg: '#FFFFFF',
    },
    dark: {
      primary: '#FF385C', primaryHover: '#E00B41',
      primaryGradient: 'linear-gradient(90deg, #E61E4D 0%, #D70466 100%)', onPrimary: '#FFFFFF',
      surface: '#121212', surfaceAlt: '#1E1E1E', border: '#333333',
      text: '#EDEDED', textMuted: '#A0A0A0', homeGradientEnd: '#2A1418', headerBg: '#121212',
    },
  },
  {
    id: 'facebook',
    name: 'Facebook',
    desc: 'ฟ้าน้ำเงินคลาสสิก พื้นเทาอ่อน การ์ดขาว',
    radiusCard: '8px',
    radiusBtn: '6px',
    fontBody: `'Segoe UI', Helvetica, Arial, ${THAI_SANS}`,
    fontHeading: `'Segoe UI', Helvetica, Arial, ${THAI_SANS}`,
    light: {
      primary: '#1877F2', primaryHover: '#166FE5', primaryGradient: '#1877F2', onPrimary: '#FFFFFF',
      surface: '#FFFFFF', surfaceAlt: '#F0F2F5', border: '#DADDE1',
      text: '#050505', textMuted: '#65676B', homeGradientEnd: '#E7F0FD', headerBg: '#FFFFFF',
    },
    dark: {
      primary: '#2D88FF', primaryHover: '#4599FF', primaryGradient: '#2D88FF', onPrimary: '#FFFFFF',
      surface: '#242526', surfaceAlt: '#18191A', border: '#3E4042',
      text: '#E4E6EB', textMuted: '#B0B3B8', homeGradientEnd: '#1C2B40', headerBg: '#242526',
    },
  },
  {
    id: 'instagram',
    name: 'Instagram',
    desc: 'ไล่สีส้ม ชมพู ม่วง บนพื้นขาวมินิมอล',
    radiusCard: '14px',
    radiusBtn: '10px',
    fontBody: `-apple-system, 'Segoe UI', Roboto, ${THAI_SANS}`,
    fontHeading: `-apple-system, 'Segoe UI', Roboto, ${THAI_SANS}`,
    light: {
      primary: '#DD2A7B', primaryHover: '#C1246B',
      primaryGradient: 'linear-gradient(45deg, #F58529 0%, #DD2A7B 45%, #8134AF 75%, #515BD4 100%)', onPrimary: '#FFFFFF',
      surface: '#FFFFFF', surfaceAlt: '#FAFAFA', border: '#DBDBDB',
      text: '#262626', textMuted: '#737373', homeGradientEnd: '#FDEBF3', headerBg: '#FFFFFF',
    },
    dark: {
      primary: '#F2559A', primaryHover: '#FF6FAB',
      primaryGradient: 'linear-gradient(45deg, #F58529 0%, #DD2A7B 45%, #8134AF 75%, #515BD4 100%)', onPrimary: '#FFFFFF',
      surface: '#000000', surfaceAlt: '#121212', border: '#262626',
      text: '#F5F5F5', textMuted: '#A8A8A8', homeGradientEnd: '#2A0F1E', headerBg: '#000000',
    },
  },
  {
    id: 'gemini',
    name: 'Gemini',
    desc: 'ไล่สีฟ้า ม่วง ชมพูนุ่ม ๆ ปุ่มทรงแคปซูล',
    radiusCard: '24px',
    radiusBtn: '999px',
    fontBody: `'Google Sans', Roboto, ${THAI_SANS}`,
    fontHeading: `'Google Sans', Roboto, ${THAI_SANS}`,
    light: {
      primary: '#4C6FDB', primaryHover: '#3B5CC4',
      primaryGradient: 'linear-gradient(90deg, #4285F4 0%, #9B72CB 55%, #D96570 100%)', onPrimary: '#FFFFFF',
      surface: '#FFFFFF', surfaceAlt: '#F0F4F9', border: '#DDE3EA',
      text: '#1F1F1F', textMuted: '#5E5E5E', homeGradientEnd: '#EEF0FC', headerBg: '#FFFFFF',
    },
    dark: {
      primary: '#8AB4F8', primaryHover: '#A7C7FA',
      primaryGradient: 'linear-gradient(90deg, #4285F4 0%, #9B72CB 55%, #D96570 100%)', onPrimary: '#FFFFFF',
      surface: '#131314', surfaceAlt: '#1E1F20', border: '#333537',
      text: '#E3E3E3', textMuted: '#ABABAB', homeGradientEnd: '#1C1F33', headerBg: '#131314',
    },
  },
  {
    id: 'claude',
    name: 'Claude',
    desc: 'พื้นงาช้าง สีดินเผา หัวข้อแบบ serif',
    radiusCard: '12px',
    radiusBtn: '8px',
    fontBody: THAI_SANS,
    fontHeading: `Georgia, 'Times New Roman', ${THAI_SANS}`,
    light: {
      primary: '#C96442', primaryHover: '#B4552F', primaryGradient: '#C96442', onPrimary: '#FFFFFF',
      surface: '#FAF9F5', surfaceAlt: '#F0EEE6', border: '#E3DFD3',
      text: '#3D3929', textMuted: '#7A7566', homeGradientEnd: '#F5E9E1', headerBg: '#FAF9F5',
    },
    dark: {
      primary: '#D97757', primaryHover: '#E38A6C', primaryGradient: '#D97757', onPrimary: '#FFFFFF',
      surface: '#262624', surfaceAlt: '#30302E', border: '#43423F',
      text: '#ECEAE3', textMuted: '#A9A69C', homeGradientEnd: '#3A2A22', headerBg: '#262624',
    },
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    desc: 'ขาวดำมินิมอล ปุ่มดำทรงแคปซูล',
    radiusCard: '16px',
    radiusBtn: '999px',
    fontBody: `-apple-system, 'Segoe UI', ${THAI_SANS}`,
    fontHeading: `-apple-system, 'Segoe UI', ${THAI_SANS}`,
    light: {
      primary: '#0D0D0D', primaryHover: '#2F2F2F', primaryGradient: '#0D0D0D', onPrimary: '#FFFFFF',
      surface: '#FFFFFF', surfaceAlt: '#F4F4F4', border: '#E5E5E5',
      text: '#0D0D0D', textMuted: '#6B6B6B', homeGradientEnd: '#F4F4F4', headerBg: '#FFFFFF',
    },
    dark: {
      primary: '#FFFFFF', primaryHover: '#E5E5E5', primaryGradient: '#FFFFFF', onPrimary: '#0D0D0D',
      surface: '#212121', surfaceAlt: '#2F2F2F', border: '#3A3A3A',
      text: '#ECECEC', textMuted: '#B4B4B4', homeGradientEnd: '#2F2F2F', headerBg: '#212121',
    },
  },
  {
    id: 'netflix',
    name: 'Netflix',
    desc: 'พื้นดำ ปุ่มแดงเข้ม ตัวหนา ดูเป็นโรงหนัง',
    forceDark: true,
    radiusCard: '6px',
    radiusBtn: '4px',
    fontBody: `Helvetica, Arial, ${THAI_SANS}`,
    fontHeading: `Helvetica, Arial, ${THAI_SANS}`,
    light: {
      primary: '#E50914', primaryHover: '#F6121D', primaryGradient: '#E50914', onPrimary: '#FFFFFF',
      surface: '#141414', surfaceAlt: '#232323', border: '#333333',
      text: '#FFFFFF', textMuted: '#B3B3B3', homeGradientEnd: '#3A0A0C', headerBg: '#000000',
    },
    dark: {
      primary: '#E50914', primaryHover: '#F6121D', primaryGradient: '#E50914', onPrimary: '#FFFFFF',
      surface: '#141414', surfaceAlt: '#232323', border: '#333333',
      text: '#FFFFFF', textMuted: '#B3B3B3', homeGradientEnd: '#3A0A0C', headerBg: '#000000',
    },
  },
  {
    id: 'prime',
    name: 'Prime Video',
    desc: 'กรมท่าเข้ม ปุ่มฟ้าสว่าง สไตล์สตรีมมิ่ง',
    forceDark: true,
    radiusCard: '8px',
    radiusBtn: '6px',
    fontBody: `'Amazon Ember', Arial, ${THAI_SANS}`,
    fontHeading: `'Amazon Ember', Arial, ${THAI_SANS}`,
    light: {
      primary: '#1A98FF', primaryHover: '#47ABFF', primaryGradient: '#1A98FF', onPrimary: '#FFFFFF',
      surface: '#0F171E', surfaceAlt: '#1A242F', border: '#2C3A47',
      text: '#FFFFFF', textMuted: '#8197A4', homeGradientEnd: '#0B2A44', headerBg: '#00050D',
    },
    dark: {
      primary: '#1A98FF', primaryHover: '#47ABFF', primaryGradient: '#1A98FF', onPrimary: '#FFFFFF',
      surface: '#0F171E', surfaceAlt: '#1A242F', border: '#2C3A47',
      text: '#FFFFFF', textMuted: '#8197A4', homeGradientEnd: '#0B2A44', headerBg: '#00050D',
    },
  },
]

export const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<ThemeId, ThemeDef>

export const DEFAULT_THEME: ThemeId = 'canva'
export const STYLE_KEY = 'coe_style'
export const MODE_KEY = 'coe_theme'

export function readStyle(): ThemeId {
  const v = localStorage.getItem(STYLE_KEY) as ThemeId | null
  return v && v in THEME_BY_ID ? v : DEFAULT_THEME
}

export function readMode(): Mode {
  const v = localStorage.getItem(MODE_KEY)
  return v === 'light' || v === 'dark' || v === 'system' ? v : 'system'
}

export function isDark(theme: ThemeDef, mode: Mode): boolean {
  if (theme.forceDark) return true
  if (mode === 'system') return window.matchMedia('(prefers-color-scheme: dark)').matches
  return mode === 'dark'
}

/** Write the theme's CSS variables onto <html>. */
export function applyAppearance(style: ThemeId = readStyle(), mode: Mode = readMode()) {
  const theme = THEME_BY_ID[style]
  const dark = isDark(theme, mode)
  const p = dark ? theme.dark : theme.light
  const root = document.documentElement
  root.classList.toggle('dark', dark)
  root.dataset.style = style
  const vars: Record<string, string> = {
    '--primary': p.primary,
    '--primary-hover': p.primaryHover,
    '--primary-gradient': p.primaryGradient,
    '--on-primary': p.onPrimary,
    '--surface': p.surface,
    '--surface-alt': p.surfaceAlt,
    '--border': p.border,
    '--text': p.text,
    '--text-muted': p.textMuted,
    '--home-gradient-end': p.homeGradientEnd,
    '--header-bg': p.headerBg,
    '--radius-card': theme.radiusCard,
    '--radius-btn': theme.radiusBtn,
    '--font-body': theme.fontBody,
    '--font-heading': theme.fontHeading,
  }
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v)
  root.style.colorScheme = dark ? 'dark' : 'light'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', p.headerBg)
}
