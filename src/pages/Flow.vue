<template>
  <OnboardingShell :step="currentStep + 1" :total="9" @next="handlePrimary" @back="goBack"
    :next-label="current.primary || 'Continue'" :next-disabled="isPrimaryDisabled" :secondary-label="current.secondary"
    @secondary="skip" :hide-back="currentStep === 0">
    <CamelliaLoading :show="retinoidLoading" :fullscreen="true" />
    <div class="flow-container">
      <transition :name="direction === 'forward' ? 'fade-slide-forward' : 'fade-slide-backward'" mode="out-in">
        <div :key="currentStep" class="step-content">
          <h1 class="flow__title">{{ current.title }}</h1>
          <p class="flow__desc">{{ current.subtitle }}</p>

          <!-- Step 1: Goals (multi) -->
          <div v-if="current.type === 'multi'" class="goals__grid">
            <button v-for="g in current.options" :key="g.id"
              :class="['goals__item', { selected: isSelectedGoal(g.id) }]" @click="toggleMulti(g.id)">
              <div class="goals__item-check">
                <span v-if="isSelectedGoal(g.id)">✓</span>
              </div>
              <img :src="g.goalIconUrl || g.icon" class="goals__item-icon" alt="" />
              <span class="goals__item-name">{{ g.goalName || g.label }}</span>
              <div class="goals__item-info" @click.stop="showInfo(g, $event)">i</div>
            </button>
            <div v-if="goalTipText" class="goals__item-tip" :style="{ top: goalTipTop + 'px' }">
              <span class="close" @click="goalTipText = ''">×</span>
              {{ goalTipText }}
            </div>
          </div>

          <!-- Step 2: Products (product) -->
          <div v-else-if="current.type === 'product'" class="step-products">
            <div class="step-products__search">
              <div class="search-input-wrapper">
                <span class="search-icon">🔍</span>
                <input v-model="searchQuery" type="text" placeholder="Search products..." @input="handleSearch"
                  @focus="handleInputFocus" @blur="handleInputBlur" />
              </div>
              <div v-if="isSearchFocused" class="step-products__search-results">
                <div v-for="p in searchResults" :key="p.mid || p.productId" class="step-products__search-item"
                  :class="{ 'is-selected': isProductSelected(p) }" @mousedown.prevent="handleSelectProduct(p)">
                  <div class="item-content">
                    <div class="item-image">
                      <img :src="p.image || p.productImgUrl || '/src/static/imgs/product.png'" alt="" />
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

            <div class="step-products__upload" @click="triggerProductUpload">
              <div class="upload-icon">📷</div>
              <span>Take a picture of your product</span>
              <input type="file" ref="productFileInput" @change="handleProductFileChange" accept="image/*" hidden />
            </div>

            <div v-if="form.products.length > 0" class="step-products__added">
              <Eyebrow text="Products added to your audit" />
              <div class="step-products__list">
                <Card v-for="(p, index) in form.products" :key="index" class="step-products__card">
                  <div class="card-inner">
                    <div class="card-image">
                      <img :src="p.image || p.productImgUrl || p.img || '/src/static/imgs/product.png'" alt="" />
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

          <!-- Step 3: Photo (photo) -->
          <div v-else-if="current.type === 'photo'" class="step-photo">
            <div class="step-photo__upload" @click="triggerFaceUpload" style="position: relative; overflow: hidden;">
              <CamelliaLoading :show="loading" :opacity="0.8" />
              <div class="upload-icon">
                <img v-if="form.facePhoto" :src="form.facePhoto" class="preview-img" />
                <span v-else style="font-size: 32px;">📷</span>
              </div>
              <span v-if="!form.facePhoto">Position your face here</span>
              <span v-else>Retake photo</span>
              <input type="file" ref="faceFileInput" @change="handleFaceFileChange" accept="image/*" hidden
                capture="user" />
            </div>

            <div class="step-photo__tips">
              <Eyebrow text="FOR THE BEST READ ON YOUR SKIN" />
              <ul class="tips-list">
                <li v-for="(tip, index) in photoTips" :key="index">
                  <span class="bullet">•</span>
                  {{ tip }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Step 4-7: Questions (single) -->
          <div v-else class="step-questions">
            <div class="step-questions__list">
              <button v-for="opt in current.options" :key="opt.key"
                :class="['step-questions__item', { selected: isSelectedSingle(opt.key) }]"
                @click="selectSingle(opt.key)">
                <div class="step-questions__item-check">
                  <span v-if="isSelectedSingle(opt.key)">✓</span>
                </div>
                <span class="step-questions__item-name">{{ opt.label }}</span>
              </button>
            </div>
          </div>
        </div>
      </transition>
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
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import OnboardingShell from '@/components/OnboardingShell.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import Card from '@/components/Card.vue'
import Badge from '@/components/Badge.vue'
import CamelliaLoading from '@/components/CamelliaLoading.vue'
import { getPlanGoals } from '@/api/index.js'
import { searchProduct, uploadProductImage, getquestionnaire, commitProfile, getUserQuesInfo, addToMySkincare, uploadFace } from '@/api/flow.js'
import { convertImageToBase64 } from '@/utils/imgToBase'

const router = useRouter()
const route = useRoute()
const store = useStore()

const currentStep = ref(parseInt(route.query.step) || 0)
const direction = ref('forward')
const loading = ref(false)
const retinoidLoading = ref(false)
const isDetecting = ref(false)

const form = reactive({
  skinGoals: [],
  products: [],
  productPhoto: "",
  facePhoto: "",
  washing_feel: "",
  midday_oil_show: "",
  apply_product_feel: "",
  retinoid_used: ""
})

const goalTipText = ref("")
const goalTipTop = ref(0)

const userQuesInfo = computed(() => store.state.userInfo.userQuesInfo || {})

watch(() => userQuesInfo.value, () => {
  Object.keys(userQuesInfo.value).forEach(item => {
    if (Object.keys(form).includes(item) && userQuesInfo.value[item]) {
      form[item] = userQuesInfo.value[item]
    }
  })
}, { deep: true, immediate: true })

const photoTips = [
  "Natural light — face a window if you can",
  "Clean face, no makeup or products applied",
  "Camera straight on, at eye level",
  "No filters, flash, or harsh shadows",
  "Hair back so your full face is visible"
]

const steps = reactive([
  {
    type: "multi",
    modelKey: "goals",
    title: "What brings you here?",
    subtitle: "Pick up to 3 goals. These shape your protocol.",
    primary: "Continue",
    secondary: "",
    mode: 'checkbox',
    options: []
  },
  {
    type: "product",
    title: "What are you currently using?",
    subtitle: "Add the products already on your shelf. We’ll audit what’s working, what’s conflicting, and what’s missing.",
    primary: "Continue",
    secondary: "Skip for now"
  },
  {
    type: "photo",
    title: "Let’s read your skin.",
    subtitle: "A quick photo helps us understand your texture, pore patterns, and where your skin needs support most.",
    primary: "Take a photo",
    secondary: "Skip for now"
  }
])

const current = computed(() => steps[currentStep.value] || {})

const fetchGoals = async () => {
  try {
    const res = await getPlanGoals({})
    if (res && res.length > 0) {
      steps[0].options = res.map(item => ({
        id: item.id,
        goalName: item.goalName,
        goalIconUrl: item.goalIconUrl,
        description: item.description
      }))
    }
  } catch (e) {
    console.error('Failed to fetch goals:', e)
  }
}

const fetchQuestion = async () => {
  try {
    const res = await getquestionnaire({ questionType: 'create_plan_question' })
    if (res && res.length > 0) {
      const formatted = res.map(item => ({
        type: 'single',
        modelKey: item.questionCode,
        title: item.questionName,
        subtitle: item.description,
        primary: item.questionCode === 'retinoid_used' ? "See my protocol" : "Continue",
        secondary: "Skip for now",
        mode: item.questionCode === 'retinoid_used' ? 'checkbox' : 'radio',
        options: item.options.map(option => ({
          label: option.optionName,
          key: option.optionCode
        }))
      }))
      // Ensure we only append once
      if (steps.length === 3) {
        steps.push(...formatted)
      }
    }
  } catch (e) {
    console.error('Failed to fetch questions:', e)
  }
}

const fetchUserInfo = async () => {
  try {
    const res = await getUserQuesInfo({})
    if (res) {
      store.commit('userInfo/updateUserQuesInfo', res)
    }
  } catch (e) {
    console.error('Failed to fetch user info:', e)
  }
}

// Goals
const isSelectedGoal = (id) => form.skinGoals.includes(id)
const toggleMulti = (id) => {
  if (isSelectedGoal(id)) {
    form.skinGoals = form.skinGoals.filter(x => x !== id)
  } else if (form.skinGoals.length < 3) {
    form.skinGoals.push(id)
  }
}

const showInfo = (g, e) => {
  goalTipText.value = g.description || g.label || 'No description available.'
  const rect = e.target.getBoundingClientRect()
  const containerRect = document.querySelector('.flow-container').getBoundingClientRect()
  goalTipTop.value = rect.top - containerRect.top - 10
}

// Products
const searchQuery = ref('')
const searchResults = ref([])
const isSearchFocused = ref(false)
const productFileInput = ref(null)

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
      searchResults.value = []
    }
  }, 300)
}
const handleInputFocus = () => { isSearchFocused.value = true; handleSearch() }
const handleInputBlur = () => setTimeout(() => { isSearchFocused.value = false }, 200)
const isProductSelected = (p) => form.products.some(fp => (fp.mid || fp.productId) === (p.mid || p.productId))
const handleSelectProduct = (p) => {
  if (isProductSelected(p)) removeProduct(p)
  else form.products.push(p)
}
const removeProduct = (p) => {
  form.products = form.products.filter(fp => (fp.mid || fp.productId) !== (p.mid || p.productId))
}

const triggerProductUpload = () => { if (productFileInput.value) productFileInput.value.click() }
const handleProductFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const tempUrl = URL.createObjectURL(file)
  convertImageToBase64(tempUrl, base64 => afterUploadProductPhoto(base64))
  e.target.value = ''
}
const afterUploadProductPhoto = async (base64) => {
  try {
    isDetecting.value = true;
    showDetectionModal.value = true;
    const res = await uploadProductImage({ photoUrl: base64 })
    const product = res.result || res;
    detectionResult.imageBase64 = base64;
    detectionResult.nameEn = product.nameEn || "Unknown Product";
    detectionResult.brandNameEn = product.brandNameEn || "Unknown Brand";
    detectionResult.mid = product.mid;
    store.commit('userInfo/updateUserQuesInfo', { skinInfo: JSON.stringify(product) });
    steps[currentStep.value].primary = 'Continue';
  } catch (error) {
    alert("Upload failed")
    showDetectionModal.value = false;
  } finally {
    isDetecting.value = false;
  }
}
const confirmDetection = () => {
  const pToAdd = {
    mid: detectionResult.mid, productId: detectionResult.mid,
    nameEn: detectionResult.nameEn, brandNameEn: detectionResult.brandNameEn,
    img: detectionResult.imageBase64, lastCategoryNameEn: "Detected"
  };
  if (!form.products.find(p => (p.mid || p.productId) === pToAdd.mid)) form.products.push(pToAdd);
  showDetectionModal.value = false;
}

// Face Photo
const faceFileInput = ref(null)
const triggerFaceUpload = () => { if (faceFileInput.value) faceFileInput.value.click() }
const handleFaceFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const tempUrl = URL.createObjectURL(file)
  convertImageToBase64(tempUrl, base64 => afterUploadFace(base64))
  e.target.value = ''
}
const afterUploadFace = async (base64) => {
  form.facePhoto = base64;
  loading.value = true;
  try {
    const res = await uploadFace({ imageBase64: base64 })
    store.commit('userInfo/updateUserQuesInfo', { skinInfo: JSON.stringify(res.result || res) })
    steps[currentStep.value].primary = 'Continue';
  } catch (error) {
    alert("Analysis failed")
  } finally {
    loading.value = false;
  }
}

// Single choice questions
const isSelectedSingle = (key) => form[current.value.modelKey] === key
const selectSingle = (key) => {
  form[current.value.modelKey] = key
  if (currentStep.value < steps.length - 1) {
    setTimeout(() => { handlePrimary() }, 200)
  }
}

// Navigation Logic
const isPrimaryDisabled = computed(() => {
  if (current.value.type === "multi") return form.skinGoals.length === 0;
  if (current.value.type === "single" && current.value.modelKey) {
    return !form[current.value.modelKey]
  }
  return false;
})

const handlePrimary = async () => {
  if (isPrimaryDisabled.value) return;

  if (current.value.type === 'product') {
    if (form.products.length > 0) {
      const mids = form.products.map(item => item.mid || item.productId);
      try {
        await addToMySkincare({ cosmeticIds: mids })
      } catch (e) { console.error('Failed to save products:', e) }
    }
  } else if (current.value.type === 'photo') {
    if (!form.facePhoto) {
      triggerFaceUpload();
      return;
    }
  }

  store.commit('userInfo/updateUserQuesInfo', { ...form })

  if (currentStep.value < steps.length - 1) {
    direction.value = 'forward'
    currentStep.value++
    goalTipText.value = "" // Clear tip on next
  } else {
    // Final Step Submit
    retinoidLoading.value = true
    try {
      await commitProfile({
        skinGoals: form.skinGoals,
        products: form.products,
        washing_feel: form.washing_feel,
        midday_oil_show: form.midday_oil_show,
        apply_product_feel: form.apply_product_feel,
        retinoid_used: form.retinoid_used
      })
      router.push('/audit')
    } catch (e) {
      alert("Failed to commit profile")
    } finally {
      retinoidLoading.value = false
    }
  }
}

const skip = () => {
  store.commit('userInfo/updateUserQuesInfo', { ...form })
  if (currentStep.value < steps.length - 1) {
    direction.value = 'forward'
    currentStep.value++
    goalTipText.value = "" // Clear tip on skip
  } else {
    handlePrimary() // If skip on last, just submit
  }
}

const goBack = () => {
  if (currentStep.value > 0) {
    direction.value = 'backward'
    currentStep.value--
    goalTipText.value = "" // Clear tip on back
  } else {
    // If we're at the first step and somehow the back button is visible, 
    // we could go back to login/signup or the previous page.
    // However, we've hidden it via :hide-back="currentStep === 0".
    router.push('/login')
  }
}
const userInfo = computed(() => store.state.userInfo.userInfo);
onMounted(() => {


  const token = localStorage.getItem('token')
  if (!token || (typeof token === 'object' && Object.keys(token).length === 0)) {
    router.push('/login')
    return
  }
  if (userInfo.value.planId) {
    router.push('/home');
  } else {
    router.push('/flow');
  }
  fetchGoals()
  fetchQuestion()
  fetchUserInfo()

})
</script>

<style lang="scss" scoped>
.flow-container {
  max-width: 680px;
  position: relative;
}

.flow__title {
  font-family: 'Fraunces', serif;
  font-size: 38px;
  font-weight: 700;
  color: #2F2918;
  line-height: 1.1;
  letter-spacing: -0.02em;
  margin: 12px 0 10px;
}

.flow__desc {
  font-size: 15px;
  color: #7A7066;
  margin-bottom: 32px;
}

/* Transitions */
.fade-slide-forward-enter-active,
.fade-slide-forward-leave-active,
.fade-slide-backward-enter-active,
.fade-slide-backward-leave-active {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.fade-slide-forward-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.fade-slide-forward-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-slide-backward-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-slide-backward-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

/* Goals Styles */
.goals__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.goals__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
  border-radius: 12px;
  border: 1.5px solid #E8E1D5;
  background: #F7F3EE;
  cursor: pointer;
  text-align: left;
  transition: all 150ms;
  font-family: 'Nunito', sans-serif;

  &.selected {
    border-color: #2F2918;
    background: #FBF0E0;
  }

  &:hover {
    border-color: #2F2918;
  }
}

.goals__item-check {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  border: 2px solid #E8E1D5;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #FFFBF7;
  flex-shrink: 0;

  .selected & {
    background: #2F2918;
    border-color: #2F2918;
  }
}

.goals__item-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
  margin-left: 12px;
}

.goals__item-name {
  font-size: 14px;
  color: #2F2918;
  flex: 1;
  margin-left: 10px;
  font-weight: 400;

  .selected & {
    font-weight: 600;
  }
}

.goals__item-info {
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  border: 1.5px solid #E8E1D5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #B8AFA2;
  font-size: 12px;
  flex-shrink: 0;
  cursor: help;
  transition: all 150ms;

  &:hover {
    border-color: #2F2918;
    color: #2F2918;
  }
}

.goals__item-tip {
  position: absolute;
  right: 20px;
  width: 260px;
  padding: 16px 20px;
  background: #fae9cb;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  font-size: 13px;
  color: #7A7066;
  line-height: 1.5;
  z-index: 100;
  animation: fadeIn 0.2s ease-out;

  .close {
    float: right;
    cursor: pointer;
    font-size: 18px;
    color: #B8AFA2;
    margin-left: 10px;
    line-height: 1;

    &:hover {
      color: #2F2918;
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Products Styles */
.step-products__search {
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

.step-products__search-results {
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

.step-products__search-item {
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

.step-products__empty {
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: #B8AFA2;
}

.step-products__or {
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

.step-products__upload {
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

.step-products__added {
  margin-top: 40px;
}

.step-products__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.step-products__card {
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

/* Modal */
.step-products__modal-overlay {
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

.step-products__modal {
  background: #FFFBF7;
  border-radius: 16px;
  width: 400px;
  max-height: 90vh;
  overflow: hidden;
}

.step-products__modal-header {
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

.step-products__modal-body {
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

/* Photo */
.step-photo__upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  border: 1.5px dashed #B8AFA2;
  border-radius: 12px;
  background: #F7F3EE;
  cursor: pointer;
  transition: all 150ms;
  margin-bottom: 40px;
  position: relative;
  overflow: hidden;

  &:hover {
    border-color: #2F2918;
    background: #FBF0E0;
  }

  .upload-icon {
    font-size: 40px;
    margin-bottom: 16px;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: #E8E1D5;
    overflow: hidden;

    .preview-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  span {
    font-size: 16px;
    color: #2F2918;
    font-weight: 600;
  }
}

.step-photo__tips {
  background: #FFFBF7;
  border: 1.5px solid #E8E1D5;
  border-radius: 12px;
  padding: 24px;

  .tips-list {
    margin-top: 16px;
    list-style: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;

    li {
      display: flex;
      align-items: flex-start;
      font-size: 14px;
      color: #2F2918;
      line-height: 1.5;

      .bullet {
        color: #A0AC94;
        font-size: 18px;
        margin-right: 12px;
        line-height: 1;
      }
    }
  }
}

/* Questions */
.step-questions__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-questions__item {
  display: flex;
  align-items: center;
  padding: 18px 22px;
  border-radius: 12px;
  border: 1.5px solid #E8E1D5;
  background: #F7F3EE;
  cursor: pointer;
  transition: all 150ms;
  text-align: left;

  &.selected {
    border-color: #2F2918;
    background: #FBF0E0;
  }

  &:hover {
    border-color: #2F2918;
  }
}

.step-questions__item-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid #E8E1D5;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #FFFBF7;
  flex-shrink: 0;
  margin-right: 12px;

  .selected & {
    background: #2F2918;
    border-color: #2F2918;
  }
}

.step-questions__item-name {
  font-size: 15px;
  color: #2F2918;
  font-weight: 500;
}
</style>
