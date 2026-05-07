<template>
  <AppShell activeNav="home" @navigate="handleNavigate">
    <div class="home">
      <header class="home__header">
        <h1 class="home__greeting">Good {{ greeting }}, {{ userInfo.userName }}</h1>
        <p class="home__subtitle">Let's keep it simple {{ greeting }}.</p>
        <p class="home__desc">{{ userInfo.subTitle }}</p>
      </header>

      <div class="home__grid">
        <Card class="home__feel-card">
          <h3 class="home__card-title">How does your skin feel right now?</h3>
          <p class="home__card-subtitle">We'll adjust tonight's routine if needed.</p>
          <div class="home__chips">
            <button v-for="f in skinFeelOptions" :key="f" :class="['home__chip', { active: skinFeel.includes(f) }]"
              @click="toggleSkinFeel(f)">{{ f }}</button>
          </div>
        </Card>

        <div class="home__alert">
          <div class="home__alert-header">
            <span class="home__alert-icon">⚠</span>
            <Eyebrow text="Before you start" />
          </div>
          <p class="home__alert-text">Your Vitamin C serum is the foundation of this protocol. Once you have it — and
            your SPF — tap here and we'll build your new morning routine.</p>
          <button class="home__alert-link" @click="showCheckVisible = true">Verify my products</button>
        </div>
      </div>

      <Card class="home__routine">
        <!-- <div class="home__time-toggle" @click="toggleTimePeriod">
          <img :src="timeOfDay === 'AM' ? '/assets/icons/icon-sun.png' : '/assets/icons/moon.png'" alt=""
            class="home__time-icon" />
          <span class="home__time-label">{{ routineTitle }}</span>
          <img src="/assets/icons/moon.svg" alt="" class="home__change-icon" />
        </div> -->

        <div class="home__duration">
          <button v-for="d in durations" :key="d.id" :class="['home__duration-btn', { active: activeTab === d.id }]"
            @click="activeTab = d.id">
            <span class="home__duration-label">{{ d.label }}</span>
            <span class="home__duration-sub">{{ d.sub }}</span>
          </button>
        </div>
        <div class="home__progress">
          <div class="home__progress-bar">
            <div class="home__progress-fill" :style="{ width: progress + '%' }"></div>
          </div>
          <span class="home__progress-text">{{ currentStepText }}</span>
        </div>
        <div class="home__steps">
          <div v-for="step in filteredRoutineItems" :key="step.stepId" :class="['home__step', { done: step.checked }]"
            @click="handleCheck(step)">
            <div :class="['home__step-check', { done: step.checked }]">
              <span v-if="step.checked">✓</span>
            </div>
            <div class="home__step-info">
              <div :class="['home__step-name', { done: step.disabled }]">{{ step.name }}</div>
              <div class="home__step-desc">{{ step.desc }}</div>
            </div>
            <div class="home__step-icon">🧴</div>
          </div>
        </div>
        <Loading v-if="routineLoading" />
        <div v-if="!routineItems.length && !routineLoading" class="home__empty">
          <p>No routine items yet. Let's set up your skincare routine!</p>
        </div>
      </Card>

      <Card class="home__protocol">
        <div class="home__protocol-header">
          <Eyebrow text="Your protocol · Current milestone" />
          <button class="home__protocol-link" @click="handleNavigate('protocol')">View Protocol →</button>
        </div>
        <div class="home__protocol-content">
          <div class="home__protocol-main">
            <h3 class="home__protocol-title">{{ userStageInfo.name || 'Barrier Foundation' }}</h3>
            <div class="home__protocol-bar">
              <div class="home__protocol-fill" :style="{ width: stageProgress + '%' }"></div>
            </div>
            <span class="home__protocol-day">Day {{ userInfo.recordDays || 1 }} of{{ currentStage?.duration }}</span>
          </div>
          <div class="home__protocol-next">
            <Eyebrow text="Next milestone" />
            <p>{{ userStageInfo.expectedResult || 'Fading dark spots starts around weeks 6–8.' }}</p>
          </div>
        </div>
      </Card>
    </div>
    <ChecklistModal :visible="showCheckVisible" @close="showCheckVisible = false" />
  </AppShell>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import AppShell from '@/components/AppShell.vue'
import Card from '@/components/Card.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import Loading from '@/components/Loading.vue'
import ChecklistModal from './components/ChecklistModal.vue'
import { getRoutine, setCheckedTask, getStageInfo } from '@/api/routine'
import { getUserQuesInfo } from '@/api/flow'
import { getTimeStr } from '@/utils/dateTime'

const router = useRouter()
const store = useStore()

const userInfo = computed(() => store.state.userInfo.userInfo)
const skinFeel = computed(() => store.state.userInfo.skinFeel?.skinFeel || [])
const skinFeelDate = computed(() => store.state.userInfo.skinFeel?.date || '')

const activeTab = ref('Quick')
const timeOfDay = ref('AM')
const routineLoading = ref(false)
const userStageInfo = ref({})
const allRoutineItems = ref([])
const routineItems = ref([])
const showCheckVisible = ref(false)


const skinFeelOptions = ['all good', 'dry or tight', 'oily', 'redness', 'stinging', 'stressed']
const durations = [
  { id: 'Quick', label: 'Quick', sub: 'Up to 1 min' },
  { id: 'Standard', label: 'Standard', sub: '2-3 min.' },
  { id: 'Extended', label: 'Extended', sub: '4+ min.' },
]

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'morning'
  else if (hour >= 12 && hour < 16) return 'afternoon'
  else return 'evening'
})

const routineTitle = computed(() => {
  return timeOfDay.value === 'AM' ? "Today" : "Tonight"
})

const filteredRoutineItems = computed(() => {
  return routineItems.value.filter(item =>
    item.mode?.includes(activeTab.value) && item.periodType == timeOfDay.value
  ).sort((a, b) => a.sortOrder - b.sortOrder)
})

const checkedItems = computed(() => filteredRoutineItems.value.filter(item => item.checked))
const currentStepText = computed(() => {
  return checkedItems.value.length ? `Step ${checkedItems.value.length} of ${filteredRoutineItems.value.length}` : ''
})
const progress = computed(() => {
  if (!filteredRoutineItems.value.length) return 0
  return (checkedItems.value.length / filteredRoutineItems.value.length) * 100
})

const stageProgress = computed(() => {
  if (!userStageInfo.value.recordDays) return 4
  return Math.min((userStageInfo.value.recordDays / 28) * 100, 100)
})

const toggleSkinFeel = (item) => {
  const isAllGood = item === 'all good';
  let newSelected = [];

  if (isAllGood) {
    newSelected = ['all good'];
  } else {
    const oppositeItem = {
      'dry or tight': 'oily',
      'oily': 'dry or tight'
    }[item];

    newSelected = [...skinFeel.value];
    if (oppositeItem && newSelected.includes(oppositeItem)) {
      newSelected = newSelected.filter(i => i !== oppositeItem);
    } else {
      newSelected = newSelected.filter(i => i !== 'all good');
    }

    if (newSelected.includes(item)) {
      newSelected = newSelected.filter(i => i !== item);
    } else {
      newSelected.push(item);
    }
  }

  store.commit('userInfo/updateSkinFeel', { skinFeel: newSelected, date: getTimeStr() });
  fetchRoutine();
};

const toggleTimePeriod = () => {
  timeOfDay.value = timeOfDay.value === 'AM' ? 'PM' : 'AM'
}

const handleCheck = async (step) => {
  if (step.checked) {
    return;
  }
  try {
    const res = await setCheckedTask({
      stepId: step.stepId,
      userPlanId: userInfo.value.userPlanId,
      periodType: step.periodType,
    })
    allRoutineItems.value = allRoutineItems.value.map(item => {
      if (item.stepId === step.stepId) {
        item.checked = !item.checked
      }
      return item
    })

  } catch (error) {
    console.error('Failed to update task:', error)
  }
}

const fetchRoutine = async () => {
  try {
    routineLoading.value = true
    const res = await getRoutine({
      planId: userInfo.value.planId,
      skinFeel: skinFeel.value,
    })
    if (res) {
      store.commit('userInfo/updateUserInfo', { userPlanId: res.userPlanId, userName: res.userName })
      allRoutineItems.value = [...(res.amSteps || []), ...(res.pmSteps || [])]
      routineItems.value = allRoutineItems.value
      if (res.amDesc || res.pmDesc) {
        const desc = timeOfDay.value === 'AM' ? res.amDesc : res.pmDesc
        store.commit('userInfo/updateUserInfo', { subTitle: desc })
      }
    }
  } catch (error) {
    console.error('Failed to fetch routine:', error)
  } finally {
    routineLoading.value = false
  }
}

const fetchUserInfo = async () => {
  try {
    const res = await getUserQuesInfo({})
    if (res) {
      store.commit('userInfo/updateUserInfo', { planId: res.planId });
      store.commit('userInfo/updateUserQuesInfo', res);
    }
  } catch (e) {
    console.log(e)
  }
}

const fetchStageInfo = async () => {
  try {
    const res = await getStageInfo({})
    if (res) {
      userStageInfo.value = res.find(s => s.isCurrentStage) || res[0]
      const planStep = userStageInfo.value.recordDays || 1
      store.commit('userInfo/updateUserInfo', { planStep })
    }
  } catch (e) {
    console.log(e)
  }
}

const handleNavigate = (page) => {
  router.push('/' + page)
}

onMounted(async () => {
  const hour = new Date().getHours()
  timeOfDay.value = hour >= 5 && hour < 16 ? 'AM' : 'PM'

  const currentDate = getTimeStr()
  if (currentDate !== skinFeelDate.value) {
    store.commit('userInfo/updateSkinFeel', { skinFeel: ['all good'], date: currentDate })
  }

  await fetchUserInfo()
  fetchRoutine()
  fetchStageInfo()
})
</script>

<style lang="scss" scoped>
.home {
  padding: 40px 48px;
  max-width: 1100px;

  &__header {
    margin-bottom: 36px;
  }

  &__greeting {
    font-family: 'Fraunces', serif;
    font-size: 36px;
    font-weight: 700;
    color: #2F2918;
    line-height: 1.1;
    margin-bottom: 6px;
  }

  &__subtitle {
    font-family: 'Fraunces', serif;
    font-size: 22px;
    font-weight: 400;
    font-style: italic;
    color: #7F4D39;
    margin-bottom: 12px;
  }

  &__desc {
    font-size: 14px;
    color: #7A7066;
    max-width: 480px;
    line-height: 1.7;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 20px;
    margin-bottom: 20px;
  }

  &__feel-card {
    padding: 24px;
  }

  &__card-title {
    font-size: 15px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 4px;
  }

  &__card-subtitle {
    font-size: 13px;
    color: #7A7066;
    margin-bottom: 16px;
  }

  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__chip {
    padding: 7px 16px;
    border-radius: 9999px;
    border: 1.5px solid #E8E1D5;
    background: transparent;
    font-size: 13px;
    color: #2F2918;
    cursor: pointer;
    transition: all 150ms;

    &.active {
      background: #2F2918;
      border-color: #2F2918;
      color: #FFFBF7;
    }
  }

  &__alert {
    background: #F5E4B8;
    border-radius: 12px;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
  }

  &__alert-header {
    display: flex;
    gap: 10px;
    margin-bottom: 8px;
  }

  &__alert-icon {
    font-size: 16px;
  }

  &__alert-text {
    font-size: 13px;
    color: #2F2918;
    line-height: 1.6;
    flex: 1;
    margin-bottom: 10px;
  }

  &__alert-link {
    background: none;
    border: none;
    font-size: 13px;
    color: #7F4D39;
    font-weight: 600;
    cursor: pointer;
    text-decoration: underline;
    text-align: left;
  }

  &__routine {
    padding: 20px 24px;
    margin-bottom: 20px;
    position: relative;
  }

  &__time-toggle {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    cursor: pointer;
  }

  &__time-icon,
  &__change-icon {
    width: 32px;
    height: 32px;
  }

  &__time-label {
    font-size: 14px;
    font-weight: 600;
    color: #7A7066;
  }

  &__duration {
    display: flex;
    border: 1.5px solid #E8E1D5;
    border-radius: 10px;
    overflow: hidden;
    margin-bottom: 16px;
  }

  &__duration-btn {
    flex: 1;
    padding: 12px 8px;
    background: transparent;
    border: none;
    border-right: 1px solid #E8E1D5;
    cursor: pointer;
    transition: background 150ms;
    display: flex;
    flex-direction: column;
    align-items: center;

    &:last-child {
      border-right: none;
    }

    &.active {
      background: #2F2918;
      color: #FFFBF7;
    }

    &:not(.active) {
      color: #7A7066;
    }
  }

  &__duration-label {
    font-size: 14px;
    font-weight: 700;
  }

  &__duration-sub {
    font-size: 11px;
    opacity: 0.7;
    margin-top: 2px;
  }

  &__progress {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  &__progress-bar {
    flex: 1;
    height: 3px;
    background: #E8E1D5;
    border-radius: 9999px;
  }

  &__progress-fill {
    height: 100%;
    background: #6E7E66;
    border-radius: 9999px;
    transition: width 300ms ease;
  }

  &__progress-text {
    font-size: 12px;
    color: #B8AFA2;
    white-space: nowrap;
  }

  &__steps {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__step {
    display: flex;
    gap: 14px;
    padding: 14px 16px;
    background: #F7F3EE;
    border-radius: 10px;
    border: 1px solid #E8E1D5;
    cursor: pointer;
    transition: background 150ms;

    &.done {
      background: rgba(232, 225, 213, 0.27);
    }
  }

  &__step-check {
    width: 22px;
    height: 22px;
    border-radius: 4px;
    border: 2px solid #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;

    &.done {
      background: #6E7E66;
      border-color: #6E7E66;
      color: #FFFBF7;
      font-size: 12px;
    }
  }

  &__step-info {
    flex: 1;
  }

  &__step-name {
    font-size: 14px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 3px;

    &.done {
      color: #B8AFA2;
      text-decoration: line-through;
    }
  }

  &__step-desc {
    font-size: 12px;
    color: #7A7066;
    line-height: 1.5;
  }

  &__step-icon {
    width: 44px;
    height: 44px;
    border-radius: 8px;
    background: #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__empty {
    text-align: center;
    padding: 40px;
    color: #7A7066;
  }

  &__protocol {
    padding: 24px 28px;
  }

  &__protocol-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
  }

  &__protocol-link {
    background: none;
    border: none;
    font-size: 12px;
    font-weight: 600;
    color: #7F4D39;
    cursor: pointer;
  }

  &__protocol-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    align-items: center;
  }

  &__protocol-title {
    font-family: 'Fraunces', serif;
    font-size: 26px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 8px;
  }

  &__protocol-bar {
    height: 4px;
    background: #E8E1D5;
    border-radius: 9999px;
    margin-bottom: 8px;
    position: relative;
  }

  &__protocol-fill {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    background: #6E7E66;
    border-radius: 9999px;
  }

  &__protocol-day {
    font-size: 12px;
    color: #B8AFA2;
  }

  &__protocol-next {
    p {
      font-size: 14px;
      color: #2F2918;
      line-height: 1.5;
    }
  }
}
</style>
