<template>
  <OnboardingShell
    v-if="questions.length > 0"
    :step="4 + currentQuestionIndex"
    :total="9"
    @next="handleNext"
    @back="handleBack"
    :next-label="currentQuestion.primary || 'Continue'"
    :next-disabled="!canProceed"
    :secondary-label="currentQuestion.secondary"
    @secondary="handleNext"
    :hide-footer-back="true"
  >
    <CamelliaLoading :show="loading" :fullscreen="true" />
    <div class="step-questions">
      <Eyebrow :text="`Step ${4 + currentQuestionIndex} of 7`" />
      <h1 class="step-questions__title">{{ currentQuestion.title }}</h1>
      <p class="step-questions__desc">{{ currentQuestion.subtitle }}</p>

      <div class="step-questions__list">
        <button
          v-for="opt in currentQuestion.options"
          :key="opt.key"
          :class="['step-questions__item', { selected: isSelected(opt.key) }]"
          @click="handleOptionSelect(opt.key)"
        >
          <div class="step-questions__item-check">
            <span v-if="isSelected(opt.key)">✓</span>
          </div>
          <span class="step-questions__item-name">{{ opt.label }}</span>
        </button>
      </div>
    </div>
  </OnboardingShell>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import OnboardingShell from '@/components/OnboardingShell.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import CamelliaLoading from '@/components/CamelliaLoading.vue'
import { getquestionnaire, commitProfile } from '@/api/flow.js'

const router = useRouter()
const store = useStore()

const loading = ref(false)
const questions = ref([])
const currentQuestionIndex = ref(0)
const answers = ref({})

const fetchQuestion = async () => {
  loading.value = true
  try {
    const res = await getquestionnaire({
      questionType: 'create_plan_question'
    })
    questions.value = res.map(item => ({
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
  } catch (e) {
    console.error('Failed to fetch questions:', e)
  } finally {
    loading.value = false
  }
}

const currentQuestion = computed(() => questions.value[currentQuestionIndex.value] || {})

const isSelected = (key) => {
  return answers.value[currentQuestion.value.modelKey] === key
}

const handleOptionSelect = (key) => {
  const q = currentQuestion.value
  answers.value[q.modelKey] = key
  
  // If it's not the last question, auto-advance
  if (currentQuestionIndex.value < questions.value.length - 1) {
    setTimeout(() => {
      handleNext()
    }, 200)
  }
}

const canProceed = computed(() => {
  if (!currentQuestion.value.modelKey) return false
  return !!answers.value[currentQuestion.value.modelKey]
})

const submitAnswers = async () => {
  loading.value = true
  try {
    const params = {
      skinGoals: answers.value.skinGoals || [],
      products: answers.value.products || [],
      washing_feel: answers.value.washing_feel || "",
      midday_oil_show: answers.value.midday_oil_show || "",
      apply_product_feel: answers.value.apply_product_feel || "",
      retinoid_used: answers.value.retinoid_used || ""
    }
    await commitProfile(params)
    store.commit('userInfo/updateUserQuesInfo', params)
    router.push('/audit')
  } catch (e) {
    console.error('Failed to submit profile:', e)
    alert('Failed to submit answers')
  } finally {
    loading.value = false
  }
}

const handleNext = () => {
  if (!canProceed.value) return
  if (currentQuestionIndex.value < questions.value.length - 1) {
    currentQuestionIndex.value++
  } else {
    submitAnswers()
  }
}

const handleBack = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
  } else {
    router.push('/stepphoto')
  }
}

onMounted(() => {
  fetchQuestion()
  const userQuesInfo = store.state.userInfo.userQuesInfo || {}
  answers.value = { ...userQuesInfo }
})
</script>

<style lang="scss" scoped>
.step-questions {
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

  &__list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__item {
    display: flex;
    align-items: center;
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

  &__item-name {
    font-size: 15px;
    color: #2F2918;
    flex: 1;
    margin-left: 14px;
    font-weight: 400;

    .selected & {
      font-weight: 600;
    }
  }
}
</style>
