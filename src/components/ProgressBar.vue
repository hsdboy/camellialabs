<template>
  <div :style="wrapperStyles">
    <div :style="barStyles"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, default: 100 }
})

const width = computed(() => `${(props.value / props.max) * 100}%`)

const wrapperStyles = {
  height: '3px',
  background: '#E8E1D5',
  borderRadius: '9999px',
}

const barStyles = computed(() => ({
  height: '100%',
  borderRadius: '9999px',
  background: '#7A7066',
  width: width.value,
  transition: 'width 400ms ease',
}))
</script>
