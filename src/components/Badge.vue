<template>
  <span :style="styles">{{ label }}</span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'default' },
  label: { type: String, default: '' }
})

const C = {
  cream: '#FFFBF7', linen: '#FBF0E0', sage: '#AFBBA7',
  cognac: '#7F4D39', espresso: '#2F2918', caramel: '#D4B48A', moss: '#6E7E66',
  warmWhite: '#F7F3EE', stone: '#E8E1D5', pebble: '#B8AFA2', sageDark: '#7A7066',
  successBg: '#D8E8CC', success: '#5A7A3A',
  warningBg: '#F5E4B8', warning: '#C28A1A',
  errorBg: '#F0D5CE', error: '#A03428',
  infoBg: '#D5E4E5', info: '#3D6E70',
}

const variants = {
  active: { bg: C.successBg, color: C.success },
  gap: { bg: C.errorBg, color: C.error },
  review: { bg: C.warningBg, color: C.warning },
  info: { bg: C.infoBg, color: C.info },
  default: { bg: C.stone, color: C.sageDark },
  dark: { bg: C.espresso, color: C.cream },
  keep: { bg: C.successBg, color: C.success },
  add: { bg: C.infoBg, color: C.info },
}

const styles = computed(() => {
  const s = variants[props.variant] || variants.default
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 10px',
    borderRadius: '9999px',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    background: s.bg,
    color: s.color,
  }
})
</script>
