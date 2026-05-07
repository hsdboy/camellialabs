<template>
  <OnboardingShell :step="9" :total="9" @next="handleNext" @back="handleBack" nextLabel="Select a plan"
    :nextDisabled="!selectedPlan">
    <!-- <Loading :show="loading" /> -->
    <div class="plan">
      <p class="plan__subtitle">All protocols are free of charge. No commitments, no fine print.</p>
      <h1 class="plan__title">Find the right protocol for you.</h1>

      <div class="plan__list">
        <div v-for="p in plans" :key="p.id">
          <div v-if="p.tag" class="plan__tag">{{ p.tag }} ☆</div>
          <div :class="['plan__item', { selected: selectedPlan === p.id }]" @click="handlePlanSelect(p.id)">
            <div class="plan__item-radio">
              <div v-if="selectedPlan === p.id" class="plan__item-radio-inner"></div>
            </div>
            <div class="plan__item-content">
              <Badge variant="default" :label="p.badge" />
              <div class="plan__item-header">
                <h3 class="plan__item-title">{{ p.title }}</h3>
                <span class="plan__item-arrow">{{ expandedPlan === p.id ? '▲' : '▼' }}</span>
              </div>
              <p class="plan__item-desc">{{ p.desc }}</p>
              <div v-if="p.ingredients?.length" class="plan__item-ingredients">
                <Eyebrow text="Active ingredients" />
                <div class="plan__item-tags">
                  <span v-for="ing in p.ingredients" :key="ing" class="plan__item-tag">{{ ing }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p class="plan__note">You can change at any time</p>
    </div>
  </OnboardingShell>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import OnboardingShell from '@/components/OnboardingShell.vue'
import Badge from '@/components/Badge.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import { matchRoutine } from '@/api/flow.js'
import Loading from '@/components/Loading.vue'

const router = useRouter()
const store = useStore()

const loading = ref(false)
const selectedPlan = ref('')
const expandedPlan = ref('')
const plans = ref([])

const userInfo = computed(() => store.state.userInfo.userInfo)

const fetchPlans = async () => {
  loading.value = true
  try {
    const res = await matchRoutine({})
    if (res && res.length > 0) {
      plans.value = res.map(item => ({
        id: item.planId,
        tag: item.rankLabel,
        badge: item.planTip || '',
        title: item.planName,
        desc: item.description,
        ingredients: item.activeIngredients || []

      }))
      selectedPlan.value = res[0].planId
      expandedPlan.value = res[0].planId
    }
  } catch (e) {
    console.error('Failed to fetch plans:', e)
  } finally {
    loading.value = false
  }
}

const handlePlanSelect = (planId) => {
  selectedPlan.value = planId
  expandedPlan.value = expandedPlan.value === planId ? '' : planId
}

const handleNext = () => {
  if (!selectedPlan.value) return
  store.commit('userInfo/updateUserInfo', {
    planId: selectedPlan.value,
    planName: plans.value.find(p => p.id === selectedPlan.value)?.title
  })
  router.push('/plandetail')
}

const handleBack = () => router.push('/audit')

onMounted(() => {
  fetchPlans()
})
</script>

<style lang="scss" scoped>
.plan {
  max-width: 700px;

  &__subtitle {
    font-size: 13px;
    color: #7A7066;
    margin-bottom: 10px;
  }

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 36px;
    font-weight: 700;
    color: #2F2918;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin-bottom: 28px;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__tag {
    background: #2F2918;
    border-radius: 10px 10px 0 0;
    padding: 8px 16px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: #FFFBF7;
  }

  &__item {
    background: #F7F3EE;
    border: 1.5px solid #E8E1D5;
    border-radius: 0 0 12px 12px !important;

    padding: 18px 20px;
    cursor: pointer;
    display: flex;
    gap: 10px;
    transition: border-color 150ms;

    .plan__tag+& {
      border-radius: 12px;
    }

    &.selected {
      border-color: #2F2918;
    }
  }

  &__item-radio {
    width: 20px;
    height: 20px;
    border-radius: 9999px;
    border: 2px solid #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 2px;

    .selected & {
      border-color: #2F2918;
    }
  }

  &__item-radio-inner {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
    background: #2F2918;
  }

  &__item-content {
    flex: 1;
  }

  &__item-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 6px 0 2px;
  }

  &__item-title {
    font-family: 'Fraunces', serif;
    font-size: 22px;
    font-weight: 700;
    color: #2F2918;
    letter-spacing: -0.01em;
  }

  &__item-arrow {
    color: #B8AFA2;
    font-size: 14px;
  }

  &__item-desc {
    font-size: 13px;
    color: #7A7066;
    margin-bottom: 10px;
  }

  &__item-ingredients {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
  }

  &__item-tags {
    display: flex;
    gap: 6px;
  }

  &__item-tag {
    padding: 3px 10px;
    border-radius: 9999px;
    background: #FBF0E0;
    border: 1px solid #E8E1D5;
    font-size: 12px;
    font-weight: 600;
    color: #2F2918;
  }

  &__note {
    font-size: 12px;
    color: #B8AFA2;
    text-align: center;
    margin-top: 14px;
    font-style: italic;
  }
}
</style>
