<template>
  <div v-if="visible" class="modal-overlay" @click="close">
    <div class="modal-container" @click.stop>
      <button class="modal-close" @click="close">✕</button>

      <div class="modal-content">
        <header class="modal-header">
          <h2 class="modal-title">Where to buy</h2>
          <p class="modal-subtitle">{{ productName }}</p>
        </header>

        <div v-if="loading" class="modal-loading">
          <div class="spinner"></div>
          <p>Finding the best prices...</p>
        </div>

        <div v-else-if="!retailers.length" class="modal-empty">
          <p>No retailers found for this product.</p>
        </div>

        <div v-else class="retailer-list">
          <div v-for="r in retailers" :key="r.url" class="retailer-card" @click="handleBuy(r)">
            <div class="retailer-card__logo">
              <img v-if="r.logo" :src="r.logo" :alt="r.brand" class="retailer-logo" />
              <span v-else class="retailer-name">{{ r.brand }}</span>
            </div>
            <div class="retailer-card__info">
              <span class="retailer-card__price">{{ r.price }}</span>
              <span class="retailer-card__shipping">{{ r.shipping }}</span>
            </div>
            <div class="retailer-card__action">
              {{ r.action }} →
            </div>
          </div>
        </div>

        <p class="modal-footer-note">I bought this at a separate retailer</p>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  visible: { type: Boolean, default: false },
  productName: { type: String, default: 'this product' },
  retailers: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['close'])
const close = () => emit('close')

const getRetailerName = (action) => {
  if (action.includes('Amazon')) return 'Amazon'
  if (action.includes('Sephora')) return 'Sephora'
  if (action.includes('Ulta')) return 'Ulta'
  return 'Retailer'
}

const handleBuy = (retailer) => {
  let url = retailer.url
  if (url) {
    const searchKey = props.productName || 'product'
    const encodedKey = encodeURIComponent(searchKey)

    // Smart search link logic
    const searchConfigs = [
      { domain: 'amazon.com', searchUrl: 'https://www.amazon.com/s?k=' },
      { domain: 'sephora.com', searchUrl: 'https://www.sephora.com/search?keyword=' },
      { domain: 'ulta.com', searchUrl: 'https://www.ulta.com/search?search=' }
    ]

    for (const config of searchConfigs) {
      if (url.includes(config.domain)) {
        const normalizedUrl = url.endsWith('/') ? url : url + '/'
        const homePages = [
          `https://www.${config.domain}/`,
          `https://${config.domain}/`,
          `http://www.${config.domain}/`,
          `http://${config.domain}/`
        ]

        if (homePages.includes(normalizedUrl)) {
          url = config.searchUrl + encodedKey
          break
        }
      }
    }
    window.open(url, '_blank')
  } else {
    alert(`Redirecting to ${retailer.brand}...`)
  }
}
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
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-container {
  background: #FFFBF7;
  width: 100%;
  max-width: 450px;
  border-radius: 24px;
  position: relative;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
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
}

.modal-header {
  margin-bottom: 24px;
}

.modal-title {
  font-family: 'Fraunces', serif;
  font-size: 28px;
  color: #2F2918;
  margin-bottom: 4px;
}

.modal-subtitle {
  font-size: 14px;
  color: #7A7066;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  color: #7A7066;

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid #E8E1D5;
    border-top-color: #7F4D39;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 12px;
  }
}

.modal-empty {
  text-align: center;
  padding: 40px 0;
  color: #7A7066;
  font-size: 14px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.retailer-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.retailer-card {
  background: #FFFFFF;
  border: 1px solid #E8E1D5;
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #7F4D39;
    background: #FDFBFA;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(127, 77, 57, 0.08);
  }

  &__logo {
    flex: 1;
    display: flex;
    align-items: center;

    .retailer-logo {
      height: 24px;
      max-width: 120px;
      object-fit: contain;
    }

    .retailer-name {
      font-size: 16px;
      font-weight: 700;
      color: #2F2918;
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    margin-right: 20px;
  }

  &__price {
    font-size: 15px;
    font-weight: 700;
    color: #2F2918;
  }

  &__shipping {
    font-size: 10px;
    font-weight: 700;
    color: #7A7066;
    letter-spacing: 0.05em;
  }

  &__action {
    font-size: 13px;
    font-weight: 600;
    color: #7F4D39;
  }
}

.modal-footer-note {
  text-align: center;
  margin-top: 24px;
  font-size: 12px;
  color: #A0968A;
  font-weight: 500;
}
</style>
