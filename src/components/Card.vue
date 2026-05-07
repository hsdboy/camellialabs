<template>
  <div :style="styles" @click="$emit('click')" @mouseenter="hover = true" @mouseleave="hover = false">
    <slot />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

defineProps({
  padding: { type: String, default: '0' }
})
defineEmits(['click'])

const hover = ref(false)

const styles = computed(() => ({
  background: '#FBF0E0',
  borderRadius: '16px',
  border: '1px solid #E8E1D5',
  boxShadow: hover.value ? '0 4px 16px rgba(47,41,24,0.10)' : '0 2px 6px rgba(47,41,24,0.06)',
  transition: 'all 200ms ease',
  transform: hover.value ? 'translateY(-1px)' : 'none',
  cursor: 'pointer',
}))
</script>
