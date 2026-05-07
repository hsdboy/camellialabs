<template>
  <div class="app-shell">
    <Sidebar :activeNav="activeNav" @navigate="$emit('navigate', $event)" />
    <main class="app-shell__main">
      <slot />
    </main>
  </div>
</template>

<script setup>
import Sidebar from './Sidebar.vue'

defineProps({
  activeNav: { type: String, default: '' }
})
defineEmits(['navigate'])
</script>

<style lang="scss" scoped>
.app-shell {
  display: flex;
  height: 100vh;
  background: #FFFBF7;
  overflow: hidden;

  &__main {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
