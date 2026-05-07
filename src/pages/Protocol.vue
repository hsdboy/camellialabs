<template>
  <AppShell activeNav="protocol" @navigate="handleNavigate">
    <div class="protocol">
      <header class="protocol__header">
        <p class="protocol__subtitle">You are currently on</p>
        <h1 class="protocol__title"><em>{{ userInfo.planName }}.</em></h1>
        <p class="protocol__desc">{{ protocolDesc }}</p>
        <button class="protocol__update" @click="showGoalModal = true">↻ Update goals</button>
      </header>

      <div class="protocol__grid">
        <div class="protocol__main">
          <Card class="protocol__stage">
            <Badge variant="dark" label="YOU ARE HERE · DAILY AM" />
            <h2 class="protocol__stage-title">{{ currentStage.name }}</h2>
            <p class="protocol__stage-desc">{{ currentStage.description }}</p>
            <div class="protocol__stage-bar">
              <div class="protocol__stage-fill" :style="{ width: stageProgress + '%' }"></div>
            </div>
            <span class="protocol__stage-day">Day {{ currentStage.recordDays || 1 }} of {{ currentStage.duration
            }}</span>
            <div class="protocol__milestone">
              <Eyebrow text="Next Milestone" />
              <p>{{ currentStage.expectedResult }}</p>
            </div>


            <div class="protocol__faq">
              <Eyebrow text="What To Expect In This Stage" />
              <div v-for="faq in faqs" :key="faq.id" class="protocol__faq-item">
                <button class="protocol__faq-header" @click="expandedFaq = expandedFaq === faq.id ? null : faq.id">
                  <span>{{ faq.label }}</span>
                  <span>{{ expandedFaq === faq.id ? '▲' : '▼' }}</span>
                </button>
                <div v-if="expandedFaq === faq.id" class="protocol__faq-text">{{ faq.text }}</div>
              </div>
            </div>
          </Card>

          <div v-for="(m, i) in futureStages" :key="m.stageId" class="protocol__future">
            <div class="protocol__future-header">
              <Eyebrow :text="m.monthName || 'MONTH ' + (i + 2)" />
              <span>🔒 UNLOCKS IN {{ m.unlockDays || 0 }} DAYS</span>
            </div>
            <h3>{{ m.name }}</h3>
            <p>{{ m.description }}</p>
          </div>

          <div class="protocol__switch">
            <button class="protocol__switch-btn" @click="showSwitchPlans = !showSwitchPlans">
              Not the right fit? Switch plans
            </button>
            <div v-if="showSwitchPlans" class="protocol__plans">
              <div v-for="p in availablePlans.filter(p => p.planId !== userInfo.planId)" :key="p.planId"
                class="protocol__plan-option" @click="handleSwitchPlan(p.planId)">
                <div style="display: flex; align-items: center;gap: 5px;">
                  <div class="protocol__plan-radio">
                    <div v-if="selectedPlanId == p.planId" class="protocol__plan-radio-inner"></div>
                  </div>
                  <Badge variant="default" :label="p.planTip" />
                </div>
                <div class="protocol__plan-content">
                  <div class="protocol__plan-header">
                    <div class="protocol__plan-title">{{ p.planName }}</div>
                    <span class="protocol__plan-arrow">▼</span>
                  </div>
                  <div class="protocol__plan-desc">{{ p.description }}</div>
                </div>
              </div>
              <button class="protocol__switch-submit" @click="handleSubmitSwitch"
                :disabled="userInfo.planId == selectedPlanId">
                Switch plans
              </button>
            </div>
          </div>
        </div>

        <div class="protocol__sidebar">
          <Eyebrow text="Your at-a-glance routine" />
          <div class="protocol__routines">
            <Card v-for="block in routineBlocks" :key="block.time" class="protocol__routine-block">
              <div class="protocol__routine-time">
                <div class="protocol__routine-dot" :style="{ background: block.color }"></div>
                <Eyebrow :text="block.time" />
              </div>
              <div v-for="(step, i, arr) in block.steps" :key="step.stepId || i" class="protocol__routine-step">
                <div class="protocol__routine-icon">🧴</div>
                <div class="protocol__routine-info">
                  <div class="protocol__routine-name">{{ step.name }}</div>
                  <div class="protocol__routine-product">{{ step.product }}</div>
                  <div class="protocol__routine-note">{{ step.desc }}</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
      <Loading v-if="loading" />
      <UpdateGoalsModal :visible="showGoalModal" @close="showGoalModal = false" @update="handleUpdateGoals" />
    </div>
  </AppShell>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import AppShell from '@/components/AppShell.vue'
import Card from '@/components/Card.vue'
import Badge from '@/components/Badge.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import Loading from '@/components/Loading.vue'
import UpdateGoalsModal from './components/UpdateGoalsModal.vue';
import { matchRoutine } from '@/api/flow.js'
import { getStageInfo, createRoutineOfPlan, getRoutine } from '@/api/routine'

const router = useRouter()
const store = useStore()
const expandedFaq = ref(null)
const showSwitchPlans = ref(false)
const selectedPlanId = ref(null)
const loading = ref(false)
const showGoalModal = ref(false)

const userInfo = computed(() => store.state.userInfo.userInfo)
const userQuesInfo = computed(() => store.state.userInfo.userQuesInfo)

const currentPlan = ref('')
const protocolDesc = ref('')
const currentStage = ref({})
const futureStages = ref([])
const availablePlans = ref([])
const allStages = ref([])
const amSteps = ref([])
const pmSteps = ref([])

const faqs = [
  { id: 'normal', label: "WHAT'S NORMAL TO FEEL RIGHT NOW", text: "Brief tingling on application is normal for Vitamin C. If it's stinging after 20–30 minutes, that's a signal to pause and let your skin recover." },
  { id: 'slowdown', label: "WHEN TO SLOW DOWN", text: "Some irritation is normal. Persistent redness means it's time to slow down." },
  { id: 'progress', label: "WHEN YOU'LL PROGRESS", text: "You'll increase frequency once your skin adapts." },
  { id: 'ingredient', label: "WHAT THE INGREDIENT IS DOING", text: "Vitamin C neutralizes UV damage and signals collagen production." },
]

const stageProgress = computed(() => {
  if (!currentStage.value.recordDays) return 4
  return Math.min((currentStage.value.recordDays / 28) * 100, 100)
})

const routineBlocks = computed(() => [
  {
    time: 'Morning',
    color: '#BFA05A',
    steps: amSteps.value.filter(s => s.periodType === 'AM' || s.periodType === 'BOTH')
  },
  {
    time: 'Evening',
    color: '#7F4D39',
    steps: pmSteps.value.filter(s => s.periodType === 'PM' || s.periodType === 'BOTH')
  },
])

const fetchStageInfo = async () => {
  try {
    loading.value = true
    const res = await getStageInfo({})
    if (res && res.length) {
      allStages.value = res
      currentStage.value = res.find(s => s.isCurrentStage) || res[0]
      futureStages.value = res.filter(s => !s.isCurrentStage)
      if (currentStage.value.planName) {
        currentPlan.value = currentStage.value.planName
      }
    }
  } catch (e) {
    console.error('Failed to fetch stage info:', e)
  } finally {
    loading.value = false
  }
}

const fetchRoutine = async () => {
  const hour = new Date().getHours()
  const timeAm = hour >= 5 && hour < 16

  try {
    const res = await getRoutine({ planId: userInfo.value.planId })
    if (res) {
      amSteps.value = res.amSteps || []
      pmSteps.value = res.pmSteps || []
      protocolDesc.value = timeAm ? res.amDesc : res.pmDesc
    }
  } catch (e) {
    console.error('Failed to fetch routine:', e)
  }
}


const handleUpdateGoals = async (selectedIds) => {
  console.log("用户最新选中的目标 IDs: ", selectedIds);
  store.commit('userInfo/updateUserQuesInfo', { skinGoals: selectedIds })
  // 在这里处理后续逻辑  
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
  }, 1000);

  fetchPlans()
  // handleUpdate()
}

const handleSwitchPlan = (planId) => {
  selectedPlanId.value = planId
}

const handleSubmitSwitch = async () => {
  if (!selectedPlanId.value) return
  try {
    loading.value = true
    await createRoutineOfPlan({ planId: selectedPlanId.value })
    await fetchStageInfo()
    await fetchRoutine()
    showSwitchPlans.value = false

    store.commit('userInfo/updateUserInfo', { planId: selectedPlanId.value })
  } catch (e) {
    console.error('Failed to switch plan:', e)
  } finally {
    loading.value = false
  }
}

const handleNavigate = (page) => {
  router.push('/' + page)
}

const fetchPlans = async () => {
  try {
    const res = await matchRoutine({ pregnancy: userQuesInfo.value.pregnancy })
    if (res && res.length > 0) {
      availablePlans.value = res
    }
  } catch (e) {
    console.error('Failed to fetch plans:', e)
  }
}

onMounted(async () => {
  await fetchStageInfo()
  await fetchRoutine()
  fetchPlans()
})
</script>

<style lang="scss" scoped>
.protocol {
  padding: 40px 48px;
  max-width: 1100px;
  position: relative;

  &__header {
    margin-bottom: 32px;
  }

  &__subtitle {
    font-size: 14px;
    color: #7A7066;
    margin-bottom: 4px;
  }

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 40px;
    font-weight: 700;
    color: #2F2918;
    letter-spacing: -0.02em;
    line-height: 1.1;
    margin-bottom: 8px;

    em {
      color: #7F4D39;
    }
  }

  &__desc {
    font-size: 14px;
    color: #7A7066;
    margin-bottom: 14px;
  }

  &__update {
    padding: 8px 18px;
    border-radius: 9999px;
    background: transparent;
    border: 1.5px solid #E8E1D5;
    color: #2F2918;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr 380px;
    gap: 32px;
    align-items: start;
  }

  &__stage {
    padding: 24px 28px;
    margin-bottom: 20px;
  }

  &__stage-title {
    font-family: 'Fraunces', serif;
    font-size: 28px;
    font-weight: 700;
    color: #2F2918;
    margin: 14px 0 10px;
  }

  &__stage-desc {
    font-size: 14px;
    color: #7A7066;
    line-height: 1.7;
    margin-bottom: 16px;
  }

  &__stage-bar {
    height: 4px;
    background: #E8E1D5;
    border-radius: 9999px;
    margin-bottom: 6px;
  }

  &__stage-fill {
    height: 100%;
    background: #6E7E66;
    border-radius: 9999px;
    transition: width 300ms ease;
  }

  &__stage-day {
    font-size: 12px;
    color: #B8AFA2;
    display: block;
    text-align: right;
    margin-bottom: 16px;
  }

  &__milestone {
    border-top: 1px solid #E8E1D5;
    padding-top: 16px;

    p {
      font-size: 15px;
      font-weight: 600;
      color: #2F2918;
      margin-top: 6px;
    }
  }

  &__faq {
    margin: 20px auto;
  }

  &__faq-item {
    border-top: 1px solid #E8E1D5;
  }

  &__faq-header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 13px 0;
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #7A7066;
  }

  &__faq-text {
    padding-bottom: 14px;
    font-size: 13px;
    color: #2F2918;
    line-height: 1.6;
  }

  &__future {
    padding: 20px 24px;
    margin-bottom: 12px;
    border-radius: 14px;
    border: 1px solid #E8E1D5;
    background: #F7F3EE;
    opacity: 0.7;

    h3 {
      font-family: 'Fraunces', serif;
      font-size: 22px;
      font-weight: 600;
      color: #2F2918;
      margin-bottom: 6px;
    }

    p {
      font-size: 13px;
      color: #7A7066;
      line-height: 1.6;
    }
  }

  &__future-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
    font-size: 12px;
    color: #B8AFA2;
  }

  &__switch {
    margin-top: 20px;
  }

  &__switch-btn {
    background: none;
    border: 1px solid #E8E1D5;
    border-radius: 9999px;
    padding: 7px 16px;
    font-size: 13px;
    font-weight: 600;
    color: #7F4D39;
    cursor: pointer;
  }

  &__plans {
    margin-top: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__plan-option {
    padding: 16px 20px;
    border-radius: 12px;
    border: 1.5px solid #E8E1D5;
    background: #F7F3EE;
    cursor: pointer;
    transition: border-color 150ms;

    &:hover {
      border-color: #2F2918;
    }
  }

  &__plan-radio {
    width: 18px;
    height: 18px;
    border-radius: 9999px;
    border: 2px solid #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__plan-radio-inner {
    width: 6px;
    height: 6px;
    border-radius: 9999px;
    background: #2F2918;
  }

  &__plan-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__plan-title {
    font-family: 'Fraunces', serif;
    font-size: 18px;
    font-weight: 700;
    color: #2F2918;
  }

  &__plan-arrow {
    color: #B8AFA2;
  }

  &__plan-desc {
    font-size: 13px;
    color: #7A7066;
    margin-top: 4px;
  }

  &__switch-submit {
    padding: 11px 24px;
    border-radius: 9999px;
    background: #AFBBA7;
    color: #2F2918;
    border: none;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    align-self: flex-start;
    transition: all 150ms;

    &:hover:not(:disabled) {
      background: #6E7E66;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  &__sidebar {
    position: sticky;
    top: 40px;
  }

  &__routines {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 16px;
  }

  &__routine-block {
    padding: 20px 24px;
  }

  &__routine-time {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
  }

  &__routine-dot {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
  }

  &__routine-step {
    display: flex;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #E8E1D5;

    &:last-child {
      border-bottom: none;
    }
  }

  &__routine-icon {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    background: #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__routine-name {
    font-size: 13px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 2px;
  }

  &__routine-product {
    font-size: 12px;
    color: #7A7066;
  }

  &__routine-note {
    font-size: 11px;
    color: #B8AFA2;
    font-style: italic;
    margin-top: 2px;
  }
}
</style>
