<template>
  <OnboardingShell :step="1" :total="9" @next="handleNext" @back="handleBack" :hide-footer-back="true">
    <div class="goals">
      <Eyebrow text="Step 1 of 7" />
      <h1 class="goals__title">What brings you here?</h1>
      <p class="goals__desc">Pick up to 3 goals. These shape your protocol.</p>
      <div class="goals__grid">
        <button v-for="g in goals" :key="g.id" :class="['goals__item', { selected: selected.includes(g.id) }]"
          @click="toggleGoal(g.id)">
          <div class="goals__item-check">
            <span v-if="selected.includes(g.id)">✓</span>
          </div>
          <img :src="g.goalIconUrl" class="goals__item-icon" alt="" />
          <span class="goals__item-name">{{ g.goalName }}</span>
          <div class="goals__item-info">i</div>
        </button>
      </div>
    </div>
  </OnboardingShell>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import OnboardingShell from '@/components/OnboardingShell.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import { getPlanGoals } from '@/api/index.js'
import { commitProfile, getUserQuesInfo } from '@/api/flow.js'

const router = useRouter()
const store = useStore()

const goals = ref([])
const selected = ref([])
const loading = ref(false)

const fetchGoals = async () => {
  loading.value = true
  try {
    const res = await getPlanGoals({})
    if (res && res.length > 0) {
      goals.value = res.map(item => ({
        id: item.id,
        goalName: item.goalName,
        goalIconUrl: item.goalIconUrl
      }))
    }
  } catch (e) {
    console.error('Failed to fetch goals:', e)
  } finally {
    loading.value = false
  }
}

const fetchUserInfo = async () => {
  try {
    const res = await getUserQuesInfo({})
    if (res) {
      store.commit('userInfo/updateUserQuesInfo', res)
      if (res.skinGoals && Array.isArray(res.skinGoals)) {
        selected.value = res.skinGoals
      }
    }
  } catch (e) {
    console.error('Failed to fetch user info:', e)
  }
}

const toggleGoal = (id) => {
  if (selected.value.includes(id)) {
    selected.value = selected.value.filter(x => x !== id)
  } else if (selected.value.length < 3) {
    selected.value.push(id)
  }
}

const handleNext = async () => {
  if (selected.value.length === 0) {
    return
  }
  store.commit('userInfo/updateUserQuesInfo', { skinGoals: selected.value })
  try {
    await commitProfile({ skinGoals: selected.value })
  } catch (e) {
    console.error('Failed to commit profile:', e)
  }
  router.push('/stepproducts')
}

const handleBack = () => router.push('/signup')

onMounted(() => {
  fetchGoals()
  fetchUserInfo()
})
</script>

<style lang="scss" scoped>
.goals {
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

  &__grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  &__item {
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

  &__item-check {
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

  &__item-icon {
    width: 20px;
    height: 20px;
    object-fit: contain;
    flex-shrink: 0;
    margin-left: 12px;
  }

  &__item-name {
    font-size: 14px;
    color: #2F2918;
    flex: 1;
    margin-left: 10px;
    font-weight: 400;

    .selected & {
      font-weight: 600;
    }
  }

  &__item-info {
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
  }
}
</style>
