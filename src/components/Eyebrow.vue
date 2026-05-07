<template>
  <div :style="styles">{{ text }}</div>
</template>

<script setup>
defineProps({
  text: { type: String, default: '' },
  color: { type: String, default: '#7A7066' }
})

const styles = {
  fontSize: '11px',
  fontWeight: '700',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: '#7A7066',
  marginBottom: '16px'
}
</script>
