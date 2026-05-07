<template>
  <OnboardingShell :step="8" :total="9" @next="handleNext" @back="handleBack" nextLabel="See my starter options">
    <!-- <Loading :show="loading" /> -->
    <div class="audit">
      <h1 class="audit__title">Here's what we found, {{ userName }}.</h1>
      <p class="audit__desc">Your goals and skin type align with retinol. Barrier support is built in — this is the
        strongest evidence-based path.</p>

      <div class="audit__grid">
        <Card class="audit__card">
          <Eyebrow text="Skin profile" />
          <div class="audit__profile-list">
            <div v-for="row in displayedRows" :key="row.label" class="audit__row">
              <Eyebrow :text="row.label" />
              <span>{{ row.value }}</span>
            </div>
          </div>

          <div v-if="profileRows.length > 3" class="audit__expand-btn" @click="toggleExpand">
            <span>{{ isExpanded ? 'Show Less' : 'Show More' }}</span>
            <span class="arrow" :class="{ 'arrow-up': isExpanded }">▼</span>
          </div>

          <div class="audit__goals">
            <Eyebrow text="Your goals" />
            <div class="audit__tags">
              <Badge v-for="goal in goals" :key="goal.label" variant="default" :label="goal.label" />
            </div>
          </div>
        </Card>

        <Card class="audit__card">
          <Eyebrow text="Routine fit" />
          <div class="audit__badges">
            <Badge variant="keep" :label="'keep ' + (diagnosisData.keepGroup?.length || 0)" />
            <Badge variant="review" :label="'review ' + (diagnosisData.reviewGroup?.length || 0)" />
            <Badge variant="add" :label="'add ' + (diagnosisData.gap?.length || 0)" />
          </div>
          <div class="audit__products">
            <div v-for="(p, index) in products" :key="p.productNameEn || index" class="audit__product-container">
              <div class="audit__product" @click="toggleProduct(index)">
                <div class="audit__product-info">
                  <!-- Optional icon here if image exists: <img v-if="p.image" :src="p.image" class="audit__product-img"/> -->
                  <span>{{ p.productNameEn || p.name || 'Product' }}</span>
                </div>
                <div class="audit__product-actions">
                  <Badge :variant="p.type" :label="p.type" />
                  <span class="arrow" :class="{ 'is-open': p.isOpen }">▼</span>
                </div>
              </div>
              <div v-if="p.isOpen" class="audit__product-details">
                <p>{{ p.conflicts || 'No conflicts detected.' }}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div class="audit__info">
        <span class="audit__info-icon">ⓘ</span>
        <div>
          <Eyebrow text="The bottom line" color="#3D6E70" />
          <p>Your skin looks ready! Your barrier is healthy and sensitivity is low, so you can begin introducing a
            retinoid gradually.</p>
        </div>
      </div>
    </div>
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
import { productDiagnosisInUse } from '@/api/flow.js'
import { getPlanGoals } from '@/api/index.js'
import Loading from '@/components/Loading.vue'

const router = useRouter()
const store = useStore()

const userQuesInfo = computed(() => store.state.userInfo.userQuesInfo)
const userInfo = computed(() => store.state.userInfo.userInfo)

const loading = ref(false)
const products = ref([])
const allGoals = ref([])
const userName = computed(() => userInfo.value.name || 'Rachel')

const diagnosisData = ref({
  keepGroup: [],
  reviewGroup: [],
  gap: []
})

const getSeverityText = (val) => {
  const map = {
    0: 'Intact',
    1: 'Low',
    2: 'Low to moderate',
    3: 'Severe'
  }
  return map[val] || 'Unknown'
}

const getSkinTypeText = (val) => {
  const map = {
    0: 'Oily',
    1: 'Dry',
    2: 'Normal',
    3: 'Normal to dry'
  }
  return map[val] || 'Unknown'
}

const profileRows = computed(() => {
  if (!userQuesInfo.value || !userQuesInfo.value.skinInfo) return []
  try {
    const rawData = typeof userQuesInfo.value.skinInfo === 'string'
      ? JSON.parse(userQuesInfo.value.skinInfo)
      : userQuesInfo.value.skinInfo;

    return [
      { label: 'Skin Age', value: `${rawData.skin_age?.value || 'N/A'} Years` },
      { label: 'Skin Type', value: getSkinTypeText(rawData.skin_type?.skin_type) },
      { label: 'Eye Pouch', value: getSeverityText(rawData.eye_pouch?.value) },
      { label: 'Dark Circle', value: getSeverityText(rawData.dark_circle?.value) },
      { label: 'Forehead Wrinkle', value: getSeverityText(rawData.forehead_wrinkle?.value) },
      { label: 'Blackhead', value: getSeverityText(rawData.blackhead?.value) },
      { label: 'Crow\'s Feet', value: getSeverityText(rawData.crows_feet?.value) }
    ]
  } catch (e) {
    console.error("Failed to parse skinInfo", e);
    return []
  }
})

const isExpanded = ref(false)

const displayedRows = computed(() => {
  return isExpanded.value ? profileRows.value : profileRows.value.slice(0, 3)
})

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

const fetchDiagnosis = async () => {
  loading.value = true
  try {
    const res = await productDiagnosisInUse({})
    if (res) {
      diagnosisData.value = res
      products.value = res.all ? res.all.map(p => ({ ...p, isOpen: false })) : []
    }
  } catch (e) {
    console.error('Failed to fetch diagnosis:', e)
  } finally {
    loading.value = false
  }
}

const fetchGoals = async () => {
  try {
    const res = await getPlanGoals({})
    if (res) {
      allGoals.value = res
    }
  } catch (e) {
    console.error('Failed to fetch goals:', e)
  }
}

const goals = computed(() => {
  return allGoals.value.filter(goal => {
    const goalsArray = userQuesInfo.value?.skinGoals || []
    return goalsArray.includes(goal.id) || goalsArray.includes(String(goal.id))
  }).map(goal => ({ label: goal.goalName }))
})



const toggleProduct = (index) => {
  products.value[index].isOpen = !products.value[index].isOpen
}

const handleNext = () => router.push('/plan')
const handleBack = () => router.push({ path: '/flow', query: { step: 6 } })

onMounted(() => {
  fetchDiagnosis()
  fetchGoals()
})
</script>

<style lang="scss" scoped>
.audit {
  max-width: 820px;

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 38px;
    font-weight: 700;
    color: #2F2918;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin-bottom: 10px;
  }

  &__desc {
    font-size: 15px;
    color: #7A7066;
    margin-bottom: 32px;
  }

  &__grid {
    display: flex;
    gap: 24px;
    margin-bottom: 28px;
  }

  &__card {
    flex: 1;
    padding: 20px 24px;
  }

  &__row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #E8E1D5;
    font-size: 14px;
    color: #2F2918;
  }

  &__goals {
    padding-top: 12px;
  }

  &__tags {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 8px;
  }

  &__badges {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  &__products {
    display: flex;
    flex-direction: column;
  }

  &__product-container {
    border-bottom: 1px solid #E8E1D5;
    &:last-child {
      border-bottom: none;
    }
  }

  &__product {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    font-size: 14px;
    color: #2F2918;
    font-weight: 500;
    cursor: pointer;
  }

  &__product-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__product-details {
    padding-bottom: 12px;
    font-size: 13px;
    color: #7A7066;
    line-height: 1.4;
  }

  &__expand-btn {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 12px 0;
    font-size: 12px;
    color: #5f8976;
    cursor: pointer;
    font-weight: 500;
  }

  .arrow {
    margin-left: 6px;
    font-size: 10px;
    transition: transform 0.3s ease;
    &.arrow-up, &.is-open {
      transform: rotate(180deg);
    }
  }

  &__info {
    background: #D5E4E5;
    border-radius: 12px;
    padding: 16px 20px;
    display: flex;
    gap: 12px;
  }

  &__info-icon {
    color: #3D6E70;
    font-size: 18px;
    flex-shrink: 0;
  }

  &__info p {
    font-size: 14px;
    color: #2F2918;
    line-height: 1.6;
    margin-top: 4px;
  }
}
</style>
