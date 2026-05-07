<template>
  <div class="onboarding-shell">
    <div class="onboarding-shell__brand">
      <img src="/assets/logo-light.png" alt="Camellia Labs" class="onboarding-shell__logo" />
      <div class="onboarding-shell__steps">
        <div
          v-for="(s, i) in steps"
          :key="i"
          :class="['onboarding-shell__step', { done: i < step - 1, current: i === step - 1 }]"
        >
          <div class="onboarding-shell__step-indicator">
            <span v-if="i < step - 1">✓</span>
            <span v-else>{{ i + 1 }}</span>
          </div>
          <span class="onboarding-shell__step-label">{{ s.label }}</span>
        </div>
      </div>
      <div class="onboarding-shell__features">
        <div v-for="f in features" :key="f" class="onboarding-shell__feature">
          <div class="onboarding-shell__feature-dot"></div>
          <span>{{ f }}</span>
        </div>
      </div>
    </div>
    <div class="onboarding-shell__content">
      <div class="onboarding-shell__header">
        <button v-if="$attrs.onBack && !hideBack" class="onboarding-shell__back" @click="$emit('back')">← Back</button>
        <ProgressBar :value="step" :max="total" class="onboarding-shell__progress" />
        <span class="onboarding-shell__step-info">Step {{ step }} of {{ total }}</span>
      </div>
      <div class="onboarding-shell__body">
        <slot />
        <div class="onboarding-shell__actions">
          <button class="onboarding-shell__btn-primary" :disabled="nextDisabled" @click="$emit('next')">{{
            nextLabel }}</button>
          <button v-if="secondaryLabel" class="onboarding-shell__btn-secondary" @click="$emit('secondary')">{{ secondaryLabel }}</button>
          <button v-else-if="$attrs.onBack && !hideBack && !hideFooterBack" class="onboarding-shell__btn-secondary" @click="$emit('back')">Go back</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import ProgressBar from './ProgressBar.vue'

defineProps({
  step: { type: Number, default: 1 },
  total: { type: Number, default: 9 },
  nextLabel: { type: String, default: 'Continue' },
  nextDisabled: { type: Boolean, default: false },
  secondaryLabel: { type: String, default: '' },
  hideFooterBack: { type: Boolean, default: false },
  hideBack: { type: Boolean, default: false }
})
defineEmits(['next', 'secondary'])

const steps = [
  { label: 'Tell us your goals' },
  { label: 'Add your skincare products' },
  { label: 'Scan your skin' },
  { label: "Rate your skin's hydration" },
  { label: 'Identify your skin type' },
  { label: 'Assess your barrier health' },
  { label: 'Share your experience with actives' },
  { label: 'Audit results' },
  { label: 'Choose a plan' },
]

const features = ['Free to use', 'Science-backed', 'Tailored to your skin']
</script>

<style lang="scss" scoped>
.onboarding-shell {
  display: flex;
  height: 100vh;
  background: #FFFBF7;

  &__brand {
    width: 260px;
    background: #2F2918;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    padding: 40px 32px;
  }

  &__logo {
    width: 100%;
    object-fit: contain;
    margin-bottom: auto;
  }

  &__steps {
    display: flex;
    flex-direction: column;
    margin-bottom: auto;
  }

  &__step {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255, 251, 247, 0.06);
    opacity: 0.35;

    &.done, &.current {
      opacity: 1;
    }
  }

  &__step-indicator {
    width: 22px;
    height: 22px;
    border-radius: 9999px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    border: 1.5px solid rgba(212, 180, 138, 0.3);
    background: transparent;
    color: #D4B48A;

    .done & {
      background: #6E7E66;
      border-color: #6E7E66;
      color: #FFFBF7;
    }

    .current & {
      border: 1.5px solid rgb(212, 180, 138);
      color: rgb(212, 180, 138);
      background: transparent;
      font-weight: 700;
    }
  }

  &__step-label {
    font-size: 13px;
    color: #D4B48A;

    .current & {
      font-size: 13px;
      font-weight: 700;
      color: rgb(255, 251, 247);
    }
  }

  &__features {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 40px;
  }

  &__feature {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: rgba(212, 180, 138, 0.7);
  }

  &__feature-dot {
    width: 4px;
    height: 4px;
    border-radius: 9999px;
    background: #6E7E66;
    flex-shrink: 0;
  }

  &__content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  &__header {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 14px 56px;
    border-bottom: 1px solid #E8E1D5;
  }

  &__back {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    color: #7A7066;
  }

  &__progress {
    flex: 1;
  }

  &__step-info {
    font-size: 12px;
    color: #B8AFA2;
    white-space: nowrap;
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    padding: 56px;
  }

  &__actions {
    margin-top: 40px;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__btn-primary {
    padding: 14px 32px;
    border-radius: 9999px;
    background: #AFBBA7;
    color: #2F2918;
    border: none;
    font-family: 'Nunito', sans-serif;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: all 150ms ease;

    &:hover {
      background: #6E7E66;
      transform: translateY(-1px);
    }

    &:disabled {
      background: #E8E1D5;
      color: #B8AFA2;
      cursor: not-allowed;
      transform: none;
    }
  }

  &__btn-secondary {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 15px;
    color: #7A7066;
    font-weight: 600;
    padding: 10px 16px;
    transition: all 200ms ease;

    &:hover {
      color: #2F2918;
      text-decoration: underline;
    }
  }
}
</style>
