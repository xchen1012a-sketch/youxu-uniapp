import type { ConfigProviderThemeVars } from '@wot-ui/ui/components/wd-config-provider/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const palettes = [
  { name: '默认蓝', accent: '#2866f1', tint: '#eaf1ff', wash: '#dcebff', active: '#2257ce' },
  { name: '松石绿', accent: '#008778', tint: '#e2f7f1', wash: '#d4f5ee', active: '#007266' },
  { name: '鸢尾紫', accent: '#7451da', tint: '#f0ebff', wash: '#e8e1ff', active: '#6344bf' },
]

export const useThemeStore = defineStore('theme-store', () => {
  const theme = ref<'light' | 'dark'>('light')
  const tone = ref(0)
  const showBadge = ref(true)
  const palette = computed(() => palettes[tone.value] || palettes[0])
  const overrides = ref<ConfigProviderThemeVars>({})
  const themeVars = computed<ConfigProviderThemeVars>(() => ({
    primary1: palette.value.tint,
    primary6: palette.value.accent,
    primary7: palette.value.active,
    buttonRadiusMain: '24rpx',
    ...overrides.value,
  }))
  const style = computed(() => `;--yx-accent:${palette.value.accent};--yx-tint:${palette.value.tint};--yx-wash:${palette.value.wash};`)
  function setThemeVars(values: Partial<ConfigProviderThemeVars>) {
    overrides.value = { ...overrides.value, ...values }
  }
  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }
  return { theme, tone, showBadge, overrides, palette, themeVars, style, setThemeVars, toggleTheme }
}, { persist: { paths: ['tone', 'showBadge', 'theme', 'overrides'] } })
