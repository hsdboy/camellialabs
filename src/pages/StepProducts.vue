<template>
  <OnboardingShell :step="2" :total="9" @next="handleNext" @back="handleBack" :hide-footer-back="true" secondary-label="Skip for now" @secondary="handleNext">
    <CamelliaLoading :show="loading" :fullscreen="true" />
    <div class="step-products">
      <Eyebrow text="Step 2 of 7" />
      <h1 class="step-products__title">What are you currently using?</h1>
      <p class="step-products__desc">
        Add the products already on your shelf. We’ll audit what’s working, what’s conflicting, and what’s missing.
      </p>

      <div class="step-products__search">
        <div class="search-input-wrapper">
          <span class="search-icon">🔍</span>
          <input v-model="searchQuery" type="text" placeholder="Search products..." class="step-products__input"
            @input="handleSearch" @focus="handleInputFocus" @blur="handleInputBlur" />
        </div>
        <div v-if="isFocused" class="step-products__search-results">
          <div v-for="p in searchResults" :key="p.mid || p.productId" class="step-products__search-item"
            :class="{ 'is-selected': isProductSelected(p) }" @mousedown.prevent="handleSelectProduct(p)">
            <div class="item-content">
              <div class="item-image">
                <img :src="p.image || p.productImgUrl || '/src/static/imgs/product.png'" alt="Product" />
              </div>
              <div class="item-info">
                <span class="item-name">{{ p.nameEn || p.productName || p.name }}</span>
                <Badge variant="default" :label="p.brandNameEn || p.brandName || ''" />
              </div>
            </div>
            <div v-if="isProductSelected(p)" class="check-icon">✓</div>
          </div>
          <div v-if="searchResults.length === 0 && !loading" class="step-products__empty">
            No results found.
          </div>
        </div>
      </div>

      <div class="step-products__or">
        <div class="line"></div>
        <span>or</span>
        <div class="line"></div>
      </div>

      <div class="step-products__upload" @click="triggerUpload">
        <div class="upload-icon">📷</div>
        <span>Take a picture of your product</span>
        <input type="file" ref="fileInput" @change="handleFileChange" accept="image/*" hidden />
      </div>

      <div v-if="form.products.length > 0" class="step-products__added">
        <Eyebrow text="Products added to your audit" />
        <div class="step-products__list">
          <Card v-for="(p, index) in form.products" :key="index" class="step-products__card">
            <div class="card-inner">
              <div class="card-image">
                <img :src="p.image || p.productImgUrl || '/src/static/imgs/product.png'" alt="Product" />
              </div>
              <div class="card-main">
                <div class="card-header">
                  <span class="name">{{ p.nameEn || p.productName || p.name }}</span>
                  <span class="close" @click="removeProduct(p)">×</span>
                </div>
                <div style="margin-top: 8px;">
                  <Badge v-if="p.lastCategoryNameEn || p.brandNameEn || p.brandName" variant="default"
                    :label="p.lastCategoryNameEn || p.brandNameEn || p.brandName" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  </OnboardingShell>

  <div v-if="showDetectionModal" class="step-products__modal-overlay" @click.self="showDetectionModal = false">
    <div class="step-products__modal" style="position: relative;">
      <CamelliaLoading :show="isDetecting" :opacity="0.8" />
      <div class="step-products__modal-header">
        <h3>Product Detected</h3>
        <span @click="showDetectionModal = false">×</span>
      </div>
      <div class="step-products__modal-body">
        <div class="detection-popup__image-wrapper">
          <img :src="detectionResult.imageBase64" alt="Product" class="detection-popup__image" />
        </div>
        <div class="detection-popup__info">
          <span class="detection-popup__brand">{{ detectionResult.brandNameEn }}</span>
          <span class="detection-popup__name">{{ detectionResult.nameEn }}</span>
        </div>
        <div class="detection-popup__actions">
          <button class="btn-primary" @click="confirmDetection">Add to Routine</button>
          <button class="btn-secondary" @click="showDetectionModal = false">Not my product</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import OnboardingShell from '@/components/OnboardingShell.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import Card from '@/components/Card.vue'
import Badge from '@/components/Badge.vue'
import CamelliaLoading from '@/components/CamelliaLoading.vue'
import { searchProduct, uploadProductImage, addToMySkincare } from '@/api/flow.js'
import { convertImageToBase64 } from '@/utils/imgToBase'

const router = useRouter()
const store = useStore()

const loading = ref(false)
const isDetecting = ref(false)
const searchQuery = ref('')
const searchResults = ref([])
const isFocused = ref(false)
const fileInput = ref(null)

const form = reactive({
  products: []
})

const showDetectionModal = ref(false)
const detectionResult = reactive({
  imageBase64: "",
  nameEn: "",
  brandNameEn: "",
  mid: ""
})

let searchTimeout = null
const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    try {
      const res = await searchProduct({ productName: searchQuery.value || '' })
      searchResults.value = res.result || res || []
    } catch (e) {
      console.error('Search failed:', e)
      searchResults.value = []
    }
  }, 300)
}

const handleInputFocus = () => {
  isFocused.value = true
  handleSearch()
}

const handleInputBlur = () => {
  setTimeout(() => {
    isFocused.value = false
  }, 200)
}

const isProductSelected = (product) => {
  return form.products.some(p => (p.mid || p.productId || p.id) === (product.mid || product.productId || product.id))
}

const handleSelectProduct = (product) => {
  if (isProductSelected(product)) {
    removeProduct(product)
  } else {
    form.products.push(product)
  }
}

const removeProduct = (product) => {
  form.products = form.products.filter(p => (p.mid || p.productId) !== (product.mid || product.productId))
}

const triggerUpload = () => {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const tempUrl = URL.createObjectURL(file)
  convertImageToBase64(tempUrl, (base64) => {
    afterUploadProductPhoto(base64)
  })
  e.target.value = ''
}

const afterUploadProductPhoto = async (base64Image) => {
  try {
    isDetecting.value = true;
    showDetectionModal.value = true;

    detectionResult.imageBase64 = base64Image;
    detectionResult.nameEn = "";
    detectionResult.brandNameEn = "";
    detectionResult.mid = "";

    const res = await uploadProductImage({ photoUrl: base64Image })
    const product = res.result || res;

    detectionResult.imageBase64 = base64Image;
    detectionResult.nameEn = product.nameEn || "Unknown Product";
    detectionResult.brandNameEn = product.brandNameEn || "Unknown Brand";
    detectionResult.mid = product.mid;

    store.commit('userInfo/updateUserQuesInfo', { skinInfo: JSON.stringify(product) });
  } catch (error) {
    console.error('uploadProductImage error:', error);
    alert("Upload failed")
    showDetectionModal.value = false;
  } finally {
    isDetecting.value = false;
  }
}

const confirmDetection = () => {
  const productToAdd = {
    mid: detectionResult.mid,
    productId: detectionResult.mid,
    nameEn: detectionResult.nameEn,
    brandNameEn: detectionResult.brandNameEn,
    img: detectionResult.imageBase64,
    lastCategoryNameEn: "Detected"
  };
  if (!form.products.find(p => (p.mid || p.productId) === productToAdd.mid)) {
    form.products.push(productToAdd);
  }
  showDetectionModal.value = false;
}

const handleNext = async () => {
  loading.value = true
  try {
    if (form.products.length > 0) {
      const mids = form.products.map(item => item.mid || item.productId);
      await addToMySkincare({ cosmeticIds: mids })
    }
    store.commit('userInfo/updateUserQuesInfo', { products: form.products })
    router.push('/stepphoto')
  } catch (e) {
    console.error('Failed to save products:', e)
    alert('Failed to save products')
  } finally {
    loading.value = false
  }
}

const handleBack = () => router.push('/goals')

</script>

<style lang="scss" scoped>
.step-products {
  max-width: 680px;

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 38px;
    font-weight: 700;
    color: #2F2918;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin: 12px 0 10px;
  }

  &__desc {
    font-size: 15px;
    color: #7A7066;
    margin-bottom: 32px;
  }

  &__search {
    position: relative;
    margin-bottom: 24px;

    .search-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      font-size: 18px;
      color: #B8AFA2;
    }

    input {
      width: 100%;
      padding: 16px 16px 16px 44px;
      border: 1.5px solid #E8E1D5;
      border-radius: 12px;
      font-size: 15px;
      color: #2F2918;
      outline: none;
      background: #F7F3EE;
      transition: all 150ms;

      &:focus {
        border-color: #2F2918;
      }
    }
  }

  &__search-results {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    background: #FFFBF7;
    border: 1.5px solid #E8E1D5;
    border-radius: 12px;
    z-index: 10;
    max-height: 300px;
    overflow-y: auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  }

  &__search-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    cursor: pointer;
    border-bottom: 1px solid #F7F3EE;

    &:last-child {
      border-bottom: none;
    }

    &:hover,
    &.is-selected {
      background: #F7F3EE;
    }

    .item-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .item-image {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      overflow: hidden;
      background: #fff;
      border: 1px solid #E8E1D5;
      flex-shrink: 0;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .item-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .item-name {
      font-size: 14px;
      color: #2F2918;
      font-weight: 500;
    }

    .check-icon {
      color: #A0AC94;
      font-weight: bold;
      font-size: 18px;
    }
  }

  &__empty {
    padding: 24px;
    text-align: center;
    font-size: 14px;
    color: #B8AFA2;
  }

  &__or {
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 32px 0;

    .line {
      flex: 1;
      height: 1px;
      background: #E8E1D5;
    }

    span {
      font-size: 14px;
      color: #B8AFA2;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
  }

  &__upload {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    border: 1.5px dashed #B8AFA2;
    border-radius: 12px;
    background: #F7F3EE;
    cursor: pointer;
    transition: all 150ms;

    &:hover {
      border-color: #2F2918;
      background: #FBF0E0;
    }

    .upload-icon {
      font-size: 32px;
      margin-bottom: 12px;
    }

    span {
      font-size: 15px;
      color: #2F2918;
      font-weight: 500;
    }
  }

  &__added {
    margin-top: 40px;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 16px;
  }

  &__card {
    padding: 16px 20px;

    .card-inner {
      display: flex;
      gap: 16px;
    }

    .card-image {
      width: 64px;
      height: 64px;
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
      border: 1px solid #E8E1D5;
      flex-shrink: 0;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .card-main {
      flex: 1;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .name {
      font-size: 15px;
      font-weight: 600;
      color: #2F2918;
    }

    .close {
      font-size: 20px;
      color: #B8AFA2;
      cursor: pointer;
      line-height: 1;

      &:hover {
        color: #2F2918;
      }
    }
  }

  &__modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  &__modal {
    background: #FFFBF7;
    border-radius: 16px;
    width: 400px;
    max-height: 90vh;
    overflow: hidden;
  }

  &__modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px;
    border-bottom: 1px solid #E8E1D5;

    h3 {
      font-family: 'Fraunces', serif;
      font-size: 20px;
      font-weight: 700;
      color: #2F2918;
    }

    span {
      cursor: pointer;
      font-size: 24px;
      color: #B8AFA2;
    }
  }

  &__modal-body {
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;

    .detection-popup__image-wrapper {
      width: 240px;
      height: 240px;
      border-radius: 16px;
      overflow: hidden;
      background: #F7F3EE;
      margin-bottom: 24px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .detection-popup__info {
      text-align: center;
      margin-bottom: 32px;
      display: flex;
      flex-direction: column;
      gap: 6px;

      .detection-popup__brand {
        font-size: 13px;
        color: #7A7066;
        text-transform: uppercase;
        letter-spacing: 0.1em;
      }

      .detection-popup__name {
        font-size: 18px;
        font-weight: 600;
        color: #2F2918;
      }
    }

    .detection-popup__actions {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .btn-primary {
        width: 100%;
        padding: 14px;
        border-radius: 9999px;
        background: #2F2918;
        color: #FFFBF7;
        font-size: 15px;
        font-weight: 600;
        border: none;
        cursor: pointer;
        transition: opacity 150ms;

        &:hover {
          opacity: 0.9;
        }
      }

      .btn-secondary {
        width: 100%;
        padding: 14px;
        border-radius: 9999px;
        background: transparent;
        color: #7A7066;
        font-size: 14px;
        font-weight: 500;
        border: none;
        cursor: pointer;
        text-decoration: underline;

        &:hover {
          color: #2F2918;
        }
      }
    }
  }
}
</style>
