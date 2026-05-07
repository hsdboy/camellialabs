<template>
  <OnboardingShell :step="9" :total="9" @next="handleNext" @back="handleBack" nextLabel="Start my routine">
    <!-- <Loading :show="loading || routineLoading" /> -->
    <div class="plandetail">
      <Eyebrow text="Your plan" />
      <h1 class="plandetail__title">You're starting with <em>{{ planName }}.</em></h1>
      <p class="plandetail__desc">Here's what to have on hand before you start.</p>

      <div class="plandetail__grid">
        <div class="plandetail__current">
          <Eyebrow text="Tonight's routine with what you have now" />
          <Card class="plandetail__current-card">
            <div v-for="p in currentProducts" :key="p.nameEn || p.name" class="plandetail__product">
              <div class="plandetail__product-icon">🧴</div>
              <span>{{ p.nameEn || p.name }}</span>
            </div>
          </Card>
        </div>

        <div class="plandetail__needed">
          <Eyebrow text="What you'll need" />
          <div class="plandetail__needed-list">
            <Card v-for="item in neededProducts" :key="item.title || item.name" class="plandetail__needed-card">
              <Badge variant="default" :label="item.tag || 'ACTIVE'" />
              <h4 class="plandetail__needed-title">{{ item.title || item.name }}</h4>
              <p class="plandetail__needed-desc">{{ item.reason || item.desc }}</p>
              <button class="plandetail__needed-link" @click="openSerumModal(item)">View product suggestions →</button>
            </Card>
          </div>
        </div>
      </div>
    </div>

    <ChooseProductModal 
      :visible="showSerumModal" 
      :productList="productList" 
      :loading="productLoading"
      @close="showSerumModal = false"
      @handleBuy="handleOpenBuy"
    />

    <BuyProductModal 
      :visible="showBuyProductModal" 
      :productName="selectedProductName"
      :retailers="retailerList"
      :loading="buyProductLoading"
      @close="showBuyProductModal = false"
    />
  </OnboardingShell>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import OnboardingShell from '@/components/OnboardingShell.vue'
import Card from '@/components/Card.vue'
import Badge from '@/components/Badge.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import { getplanDiagnosis } from '@/api/routine.js'
import { createRoutineOfPlan } from '@/api/routine.js'
import Loading from '@/components/Loading.vue'
import ChooseProductModal from '@/components/ChooseProductModal.vue'
import BuyProductModal from '@/components/BuyProductModal.vue'
import { searchProduct, getProductPrice } from '@/api/flow.js'

const router = useRouter()
const store = useStore()

const loading = ref(false)
const routineLoading = ref(false)

const userInfo = computed(() => store.state.userInfo.userInfo)
const planName = computed(() => userInfo.value.planName || 'Bright Foundation')

const currentProducts = ref([])
const neededProducts = ref([])

const showSerumModal = ref(false)
const showBuyProductModal = ref(false)
const productLoading = ref(false)
const productList = ref([])
const selectedProductName = ref('')
const ingredients = ref('')
const retailerList = ref([])
const buyProductLoading = ref(false)

const openSerumModal = async (record) => {
  showSerumModal.value = true
  productLoading.value = true
  // Parse ingredients if it's a JSON string, otherwise use as is
  try {
    const rawIngredients = record.ingredient || record.ingredients || '[]'
    ingredients.value = Array.isArray(rawIngredients) 
      ? rawIngredients.join(',') 
      : JSON.parse(rawIngredients).join(',')
  } catch (e) {
    ingredients.value = record.ingredient || record.ingredients || ''
  }

  try {
    const res = await searchProduct({
      ingredient: ingredients.value,
      productType: record.productType
    })
    productList.value = res || []
  } catch (error) {
    console.error('Failed to search products:', error)
  } finally {
    productLoading.value = false
  }
}

const handleOpenBuy = async (product) => {
  selectedProductName.value = product.nameEn || product.productName || 'this product'
  showBuyProductModal.value = true
  buyProductLoading.value = true
  retailerList.value = []

  const productId = product.mid || product.productId || product.id

  if (!productId) {
    buyProductLoading.value = false
    return
  }

  try {
    const res = await getProductPrice({ productId })
    const rawRetailers = Array.isArray(res) ? res : (res.data || [])
    retailerList.value = rawRetailers.map(r => ({
      brand: r.name || r.siteName || 'Retailer',
      price: r.price || 'N/A',
      shipping: r.shipping || 'Free Shipping',
      url: r.url || r.link,
      action: `Buy on ${r.name || r.siteName || 'Retailer'}`
    }))
  } catch (error) {
    console.error('Failed to get product prices:', error)
  } finally {
    buyProductLoading.value = false
  }
}

const fetchPlanDiagnosis = async () => {
  loading.value = true
  try {
    const res = await getplanDiagnosis({ planId: userInfo.value.planId })
    if (res) {
      currentProducts.value = res.effective || []
      neededProducts.value = res.absence || []
    }
  } catch (e) {
    console.error('Failed to fetch plan diagnosis:', e)
  } finally {
    loading.value = false
  }
}

const handleNext = () => {
  routineLoading.value = true
  createRoutineOfPlan({ planId: userInfo.value.planId })
    .then(() => {
      routineLoading.value = false
      router.push('/home')
    })
    .catch((e) => {
      console.error('Failed to create routine:', e)
      routineLoading.value = false
      router.push('/home')
    })
}

const handleBack = () => router.push('/plan')

onMounted(() => {
  fetchPlanDiagnosis()
})
</script>

<style lang="scss" scoped>
.plandetail {
  max-width: 820px;

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 38px;
    font-weight: 700;
    color: #2F2918;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin: 12px 0 10px;

    em {
      color: #7F4D39;
    }
  }

  &__desc {
    font-size: 15px;
    color: #7A7066;
    margin-bottom: 32px;
  }

  &__grid {
    display: flex;
    gap: 24px;
  }

  &__current {
    flex: 1;
  }

  &__current-card {
    padding: 0;
    overflow: hidden;
    margin-top: 12px;
  }

  &__product {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 20px;
    border-bottom: 1px dashed #E8E1D5;
    font-size: 14px;
    font-weight: 600;
    color: #2F2918;

    &:last-child {
      border-bottom: none;
    }
  }

  &__product-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__needed {
    flex: 1;
  }

  &__needed-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 12px;
  }

  &__needed-card {
    padding: 16px 20px;
  }

  &__needed-title {
    font-size: 15px;
    font-weight: 700;
    color: #2F2918;
    margin: 8px 0 6px;
  }

  &__needed-desc {
    font-size: 13px;
    color: #7A7066;
    line-height: 1.6;
    margin-bottom: 10px;
  }

  &__needed-link {
    background: none;
    border: none;
    font-size: 13px;
    color: #7F4D39;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0;
  }
}
</style>
