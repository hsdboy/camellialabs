<template>
  <button
    :style="styles"
    :disabled="disabled"
    @mouseenter="hover = true"
    @mouseleave="hover = false"
    @click="$emit('click')"
  >
    <slot />
  </button>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'dark' },
  size: { type: String, default: 'md' },
  full: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false }
})

defineEmits(['click'])

const hover = ref(false)

const C = {
  cream: '#FFFBF7',
  linen: '#FBF0E0',
  sage: '#AFBBA7',
  cognac: '#7F4D39',
  espresso: '#2F2918',
  moss: '#6E7E66',
  stone: '#E8E1D5',
  sageDark: '#7A7066',
}

const variants = {
  dark: { bg: C.espresso, color: C.cream, border: 'none' },
  sage: { bg: C.sage, color: C.espresso, border: 'none' },
  ghost: { bg: 'transparent', color: C.espresso, border: `1.5px solid ${C.stone}` },
  cognac: { bg: C.cognac, color: C.cream, border: 'none' },
  linen: { bg: C.linen, color: C.espresso, border: `1px solid ${C.stone}` },
}

const sizes = {
  sm: { padding: '8px 18px', fontSize: '13px' },
  md: { padding: '11px 24px', fontSize: '14px' },
  lg: { padding: '14px 32px', fontSize: '15px' },
}

const styles = computed(() => {
  const v = variants[props.variant] || variants.dark
  const sz = sizes[props.size] || sizes.md
  return {
    ...sz,
    width: props.full ? '100%' : undefined,
    background: hover.value && !props.disabled ?
      (props.variant === 'dark' ? '#0f0b04' : props.variant === 'sage' ? C.moss : v.bg) : v.bg,
    color: v.color,
    border: v.border,
    borderRadius: '9999px',
    fontFamily: "'Nunito', sans-serif",
    fontWeight: '700',
    cursor: props.disabled ? 'default' : 'pointer',
    opacity: props.disabled ? 0.5 : 1,
    transition: 'background 150ms ease, transform 150ms ease',
    transform: hover.value && !props.disabled ? 'translateY(-1px)' : 'none',
    whiteSpace: 'nowrap',
  }
})
</script>
