<template>
  <div class="loading">
    <div class="loading__spinner"></div>
    <span class="loading__text">{{ text }}</span>
  </div>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: 'Loading...'
  }
})
</script>

<style lang="scss" scoped>
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;

  &__spinner {
    width: 32px;
    height: 32px;
    border: 3px solid #E8E1D5;
    border-top-color: #AFBBA7;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  &__text {
    margin-top: 12px;
    font-size: 14px;
    color: #7A7066;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
