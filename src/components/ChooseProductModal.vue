<template>
  <div v-if="visible" class="modal-overlay" @click="close">
    <div class="modal-container" @click.stop>
      <button class="modal-close" @click="close">✕</button>
      
      <div class="modal-content">
        <header class="modal-header">
          <h2 class="modal-title">Choose a product</h2>
          <p class="modal-subtitle">Suggestions for your routine based on ingredients</p>
        </header>

        <div v-if="loading" class="modal-loading">
          <div class="spinner"></div>
          <p>Finding the best matches...</p>
        </div>

        <div v-else-if="!productList.length" class="modal-empty">
          <div class="empty-icon">🧴</div>
          <p>No product suggestions found for these ingredients.</p>
        </div>

        <div v-else class="product-list">
          <div v-for="(item, index) in productList" :key="index" class="product-card">
            <div class="product-card__info">
              <div class="product-card__image">
                <img v-if="item.imgUrl" :src="item.imgUrl" :alt="item.nameEn" />
                <div v-else class="product-card__placeholder">
                  {{ item.nameEn ? item.nameEn.charAt(0).toUpperCase() : 'P' }}
                </div>
              </div>
              <div class="product-card__details">
                <h3 class="product-card__name">{{ item.nameEn }}</h3>
                <div class="product-card__tag">
                  <span class="tag-icon">✨</span>
                  <span class="tag-text">{{ item.lastCategoryNameEn }}</span>
                </div>
              </div>
            </div>
            <button class="product-card__btn" @click="$emit('handleBuy', item)">
              Browse retailers
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  productList: { type: Array, default: () => [] }
})

const emit = defineEmits(['close', 'handleBuy'])
const close = () => emit('close')
</script>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(47, 41, 24, 0.4);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-container {
  background: #FFFBF7;
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  border-radius: 24px;
  position: relative;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-close {
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  font-size: 20px;
  color: #A0968A;
  cursor: pointer;
  z-index: 10;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;

  &:hover {
    background: #F5F0E8;
    color: #2F2918;
  }
}

.modal-content {
  padding: 40px;
  overflow-y: auto;
  flex: 1;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: #E8E1D5;
    border-radius: 10px;
  }
}

.modal-header {
  margin-bottom: 32px;
}

.modal-title {
  font-family: 'Fraunces', serif;
  font-size: 32px;
  color: #2F2918;
  margin-bottom: 8px;
}

.modal-subtitle {
  font-size: 14px;
  color: #7A7066;
}

.modal-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #7A7066;

  .spinner {
    width: 40px;
    height: 40px;
    border: 3px solid #E8E1D5;
    border-top-color: #7F4D39;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.modal-empty {
  text-align: center;
  padding: 60px 0;
  color: #7A7066;

  .empty-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-card {
  background: #FBF0E0;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  &__info {
    display: flex;
    gap: 16px;
  }

  &__image {
    width: 80px;
    height: 80px;
    background: #FFFFFF;
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  &__placeholder {
    font-size: 32px;
    font-weight: 700;
    color: #E8E1D5;
  }

  &__details {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 8px;
  }

  &__name {
    font-size: 16px;
    font-weight: 700;
    color: #2F2918;
    line-height: 1.3;
  }

  &__tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: #FFFBF7;
    border: 1px solid #EAE2D3;
    padding: 4px 10px;
    border-radius: 6px;
    width: fit-content;

    .tag-icon {
      font-size: 12px;
    }

    .tag-text {
      font-size: 11px;
      font-weight: 700;
      color: #7A7066;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
  }

  &__btn {
    width: 100%;
    height: 48px;
    border-radius: 24px;
    border: 1px solid #C4CCBB;
    background: #FFFBF7;
    color: #5D6B52;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: #F1F5EE;
      border-color: #A0AC94;
    }
  }
}
</style>
