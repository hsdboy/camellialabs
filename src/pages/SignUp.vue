<template>
  <div class="auth-page">
    <!-- Login View -->
    <div v-if="isLoginMode" class="login">
      <div class="login__brand">
        <div class="login__brand-deco login__brand-deco--1"></div>
        <div class="login__brand-deco login__brand-deco--2"></div>
        <div class="login__brand-deco login__brand-deco--3"></div>
        <img src="/assets/logo-light.png" alt="Camellia Labs" class="login__brand-logo" />
        <div class="login__brand-content">
          <h1 class="login__brand-title">
            Welcome<br />back.
          </h1>
          <p class="login__brand-desc">
            Sign in to continue your skincare journey.
          </p>
        </div>
      </div>
      <div class="login__form">
        <h2 class="login__form-title">Sign in.</h2>
        <p class="login__form-subtitle">
          Don't have an account? <a href="#" @click.prevent="toggleMode">Sign up</a>
        </p>
        <div class="login__social">
          <button class="login__social-btn" @click="handleGoogleLogin('google')">
            <span style="font-size: 16px;">G</span>Sign in with Google
          </button>
          <button class="login__social-btn" @click="handleGoogleLogin('apple')">
            <span style="font-size: 16px;">⌘</span>Sign in with Apple
          </button>
        </div>
        <div class="login__divider"><span>or</span></div>
        <form class="login__fields" @submit.prevent="handleLoginSubmit">
          <div class="login__field">
            <label>Email<span class="required">*</span></label>
            <div class="login__input-wrapper">
              <span class="login__input-icon">✉</span>
              <input v-model="loginForm.email" type="email" placeholder="hello@example.com" required />
            </div>
          </div>
          <div class="login__field">
            <label>Password<span class="required">*</span></label>
            <div class="login__input-wrapper">
              <span class="login__input-icon">◉</span>
              <input v-model="loginForm.password" type="password" placeholder="Your password" required />
            </div>
          </div>
          <div v-if="loginErrorMsg" class="login__error">{{ loginErrorMsg }}</div>
          <button type="submit" class="login__submit" :disabled="loginLoading">
            {{ loginLoading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>
      </div>
    </div>

    <!-- Sign Up View -->
    <div v-else class="signup">
      <div class="signup__brand">
        <div class="signup__brand-deco signup__brand-deco--1"></div>
        <div class="signup__brand-deco signup__brand-deco--2"></div>
        <div class="signup__brand-deco signup__brand-deco--3"></div>
        <img src="/assets/logo-light.png" alt="Camellia Labs" class="signup__brand-logo" />
        <div class="signup__brand-content">
          <h1 class="signup__brand-title">
            Your journey<br />begins <em>here.</em>
          </h1>
          <p class="signup__brand-desc">
            We audit your skincare routine, find the gaps, and build a personalized protocol — using what you already own.
          </p>
        </div>
        <div class="signup__brand-features">
          <div v-for="f in features" :key="f" class="signup__brand-feature">
            <div class="signup__brand-feature-dot"></div>
            <span>{{ f }}</span>
          </div>
        </div>
      </div>
      <div class="signup__form">
        <h2 class="signup__form-title">Sign up to get started.</h2>
        <p class="signup__form-subtitle">
          Already have an account? <a href="#" @click.prevent="toggleMode">Sign in</a>
        </p>
        <div class="signup__social">
          <button class="signup__social-btn" @click="handleGoogleLogin('google')">
            <span style="font-size: 16px;">G</span>
            Sign up with Google
          </button>
          <button class="signup__social-btn" @click="handleGoogleLogin('apple')">
            <span style="font-size: 16px;">⌘</span>
            Sign up with Apple
          </button>
        </div>
        <div class="signup__divider">
          <span>or</span>
        </div>
        <form class="signup__fields" @submit.prevent="handleSignupSubmit">
          <div class="signup__field-row">
            <div class="signup__field signup__field--half">
              <label>First Name<span class="required">*</span></label>
              <div class="signup__input-wrapper">
                <span class="signup__input-icon">◯</span>
                <input v-model="signupForm.firstName" type="text" placeholder="Rachel" required />
              </div>
            </div>
            <div class="signup__field signup__field--half">
              <label>Last Name<span class="required">*</span></label>
              <div class="signup__input-wrapper">
                <span class="signup__input-icon">◯</span>
                <input v-model="signupForm.lastName" type="text" placeholder="Green" required />
              </div>
            </div>
          </div>
          <div class="signup__field">
            <label>Email<span class="required">*</span></label>
            <div class="signup__input-wrapper">
              <span class="signup__input-icon">✉</span>
              <input v-model="signupForm.email" type="email" placeholder="hello@example.com" required />
            </div>
          </div>
          <div class="signup__field">
            <label>Verification Code<span class="required">*</span></label>
            <div class="signup__field-input-row">
              <div class="signup__input-wrapper">
                <span class="signup__input-icon">◯</span>
                <input v-model="signupForm.code" type="text" placeholder="Enter code" required />
              </div>
              <button type="button" class="signup__code-btn" :disabled="countdown > 0 || codeLoading" @click="getCode">
                <span v-if="codeLoading" class="signup__code-spinner"></span>
                <span v-else>{{ countdown > 0 ? `${countdown}s` : 'Get Code' }}</span>
              </button>
            </div>
          </div>
          <div class="signup__field">
            <label>Password<span class="required">*</span></label>
            <div class="signup__input-wrapper">
              <span class="signup__input-icon">◉</span>
              <input v-model="signupForm.password" type="password" placeholder="8+ characters" required minlength="8" />
            </div>
          </div>
          <div v-if="signupErrorMsg" class="signup__error">{{ signupErrorMsg }}</div>
          <button type="submit" class="signup__submit" :disabled="signupLoading">
            {{ signupLoading ? 'Signing up...' : 'Sign up' }}
          </button>
        </form>
        <p class="signup__terms">
          By signing up you agree to our <a href="#">Terms</a> and <a href="#">Privacy Policy</a>.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { signIn, signUp, register, googleLogin } from '@/api/index.js'
import { encryptPayload } from '@/utils/encrypt.js'

const router = useRouter()
const store = useStore()

const userInfo = computed(() => store.state.userInfo.userInfo)

const isLoginMode = ref(false)

const toggleMode = () => {
  isLoginMode.value = !isLoginMode.value
  loginErrorMsg.value = ''
  signupErrorMsg.value = ''
}

// === Login State ===
const loginForm = reactive({
  email: '',
  password: ''
})
const loginLoading = ref(false)
const loginErrorMsg = ref('')

// === Signup State ===
const signupForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  code: '',
  password: ''
})
const signupLoading = ref(false)
const signupErrorMsg = ref('')
const countdown = ref(0)
const codeLoading = ref(false)
const features = ['Free to use', 'Science-backed', 'Tailored to your skin']

// === Common ===
const handleGoogleLogin = async (type) => {
  try {
    const res = await googleLogin({
      domain: 'labs.4tell.cn',
      tenantId: '000000'
    }, {
      headers: { 'clientid': '428a8310cd442757ae699df5d894f051' }
    }, type)

    if (typeof res === 'string' && res.startsWith('http')) {
      window.location.href = res
    } else {
      console.error('Failed to get auth URL')
    }
  } catch (error) {
    console.error('Google/Apple login error:', error)
  }
}

// === Login Logic ===
const handleLoginSubmit = async () => {
  if (!loginForm.email || !loginForm.password) {
    loginErrorMsg.value = 'Please enter email and password'
    return
  }

  try {
    const payload = {
      grantType: 'foreignPassword',
      password: loginForm.password,
      tenantId: '000000',
      username: loginForm.email,
      clientId: "428a8310cd442757ae699df5d894f051"
    }

    const { encryptKey, data } = encryptPayload(payload)

    loginLoading.value = true
    loginErrorMsg.value = ''

    const res = await signIn(
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          'encrypt-key': encryptKey
        }
      }
    )

    const token = res.access_token || res.token || res

    if (token && typeof token === 'string') {
      store.dispatch('userInfo/setToken', token)
    }

    if (res.plan) {
      router.push('/home')
    } else {
      router.push('/goals')
    }
  } catch (error) {
    console.error('Sign in failed:', error)
    if (error.status) {
      loginErrorMsg.value = `Server error (${error.status}). Please try again later.`
    } else if (error.msg) {
      loginErrorMsg.value = error.msg
    } else {
      loginErrorMsg.value = error.message || 'Sign in failed. Please check your network connection and try again.'
    }
  } finally {
    loginLoading.value = false
  }
}

// === Signup Logic ===
const getCode = async () => {
  if (countdown.value > 0 || codeLoading.value) return

  if (!signupForm.email) {
    signupErrorMsg.value = 'Please enter email'
    return
  }

  codeLoading.value = true
  try {
    const data = await register({ email: signupForm.email })
    if (data.code === 200) {
      countdown.value = 60
      const timer = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    }
  } catch (error) {
    console.error('Failed to get code:', error)
  } finally {
    codeLoading.value = false
  }
}

const handleSignupSubmit = async () => {
  if (!signupForm.email || !signupForm.password || !signupForm.code || !signupForm.firstName || !signupForm.lastName) {
    signupErrorMsg.value = 'Please fill in all fields'
    return
  }

  try {
    const payload = {
      tenantId: "000000",
      email: signupForm.email,
      password: signupForm.password,
      userType: "app_user",
      code: signupForm.code,
      firstName: signupForm.firstName,
      lastName: signupForm.lastName,
      clientId: "428a8310cd442757ae699df5d894f051",
      grantType: 'foreignPassword',
    }
    const { encryptKey, data } = encryptPayload(payload)

    signupLoading.value = true
    signupErrorMsg.value = ''

    const res = await signUp(data, {
      headers: {
        'Content-Type': 'application/json',
        'encrypt-key': encryptKey
      }
    })

    const token = res.access_token || res.token || res
    if (token && typeof token === 'string') {
      localStorage.setItem('token', token)
    }

    store.commit('userInfo/updateUserInfo', {
      name: signupForm.firstName + ' ' + signupForm.lastName,
      email: signupForm.email
    })

    router.push('/goals')
  } catch (error) {
    console.error('Sign up failed:', error)
    signupErrorMsg.value = error.msg || error.message || 'Sign up failed. Please try again.'
  } finally {
    signupLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
/* === Login Styles === */
.login {
  display: flex;
  height: 100vh;
  background: #FFFBF7;

  &__brand {
    width: 42%;
    background: #2F2918;
    display: flex;
    flex-direction: column;
    padding: 48px 56px;
    position: relative;
    overflow: hidden;
  }

  &__brand-deco {
    position: absolute;
    border-radius: 9999px;
    border: 1px solid rgba(212, 180, 138, 0.12);

    &--1 {
      right: -80px;
      top: -80px;
      width: 320px;
      height: 320px;
    }

    &--2 {
      right: -40px;
      top: -40px;
      width: 200px;
      height: 200px;
      border-color: rgba(212, 180, 138, 0.08);
    }

    &--3 {
      left: -60px;
      bottom: 80px;
      width: 240px;
      height: 240px;
      border-color: rgba(212, 180, 138, 0.08);
    }
  }

  &__brand-logo {
    height: 44px;
    object-fit: contain;
    position: relative;
    z-index: 1;
  }

  &__brand-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
    z-index: 1;
  }

  &__brand-title {
    font-family: 'Fraunces', serif;
    font-size: 46px;
    font-weight: 700;
    color: #FFFBF7;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin-bottom: 20px;
  }

  &__brand-desc {
    font-size: 15px;
    color: #D4B48A;
    line-height: 1.7;
    max-width: 320px;
  }

  &__form {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px;
    max-width: 400px;
  }

  &__form-title {
    font-family: 'Fraunces', serif;
    font-size: 32px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 6px;
    letter-spacing: -0.02em;
  }

  &__form-subtitle {
    font-size: 14px;
    color: #7A7066;
    margin-bottom: 32px;

    a {
      color: #7F4D39;
      cursor: pointer;
      font-weight: 600;
    }
  }

  &__social {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 24px;
  }

  &__social-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 12px;
    border-radius: 10px;
    border: 1.5px solid #E8E1D5;
    background: #F7F3EE;
    font-family: 'Nunito', sans-serif;
    font-size: 14px;
    font-weight: 600;
    color: #2F2918;
    cursor: pointer;
    transition: background 150ms;

    &:hover {
      background: #E8E1D5;
    }
  }

  &__social-icon {
    font-size: 16px;
  }

  &__divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #E8E1D5;
    }

    span {
      font-size: 12px;
      color: #B8AFA2;
    }
  }

  &__fields {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 28px;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: 6px;

    label {
      font-size: 13px;
      font-weight: 600;
      color: #2F2918;

      .required {
        color: #A03428;
        margin-left: 2px;
      }
    }

    input {
      width: 100%;
      padding: 12px 14px;
      background: #F7F3EE;
      border: 1.5px solid #E8E1D5;
      border-radius: 10px;
      font-size: 14px;
      color: #2F2918;
      font-family: 'Nunito', sans-serif;
      outline: none;
      transition: border-color 150ms;

      &:focus {
        border-color: #7A7066;
      }

      &::placeholder {
        color: #B8AFA2;
      }
    }
  }

  &__input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;

    input {
      padding-left: 40px;
    }
  }

  &__input-icon {
    position: absolute;
    left: 14px;
    font-size: 16px;
    color: #7A7066;
    pointer-events: none;
    z-index: 1;
  }

  &__error {
    color: #A03428;
    font-size: 13px;
    padding: 8px 12px;
    background: #F0D5CE;
    border-radius: 8px;
  }

  &__submit {
    padding: 14px 32px;
    border-radius: 9999px;
    background: #AFBBA7;
    color: #2F2918;
    border: none;
    font-family: 'Nunito', sans-serif;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: all 150ms;

    &:hover:not(:disabled) {
      background: #6E7E66;
      transform: translateY(-1px);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

/* === Signup Styles === */
.signup {
  display: flex;
  height: 100vh;
  background: #FFFBF7;

  &__brand {
    width: 42%;
    background: #2F2918;
    display: flex;
    flex-direction: column;
    padding: 48px 56px;
    position: relative;
    overflow: hidden;
  }

  &__brand-deco {
    position: absolute;
    border-radius: 9999px;
    border: 1px solid rgba(212, 180, 138, 0.12);

    &--1 {
      right: -80px;
      top: -80px;
      width: 320px;
      height: 320px;
    }

    &--2 {
      right: -40px;
      top: -40px;
      width: 200px;
      height: 200px;
      border-color: rgba(212, 180, 138, 0.08);
    }

    &--3 {
      left: -60px;
      bottom: 80px;
      width: 240px;
      height: 240px;
      border-color: rgba(212, 180, 138, 0.08);
    }
  }

  &__brand-logo {
    height: 44px;
    object-fit: contain;
    position: relative;
    z-index: 1;
  }

  &__brand-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
    z-index: 1;
  }

  &__brand-title {
    font-family: 'Fraunces', serif;
    font-size: 46px;
    font-weight: 700;
    color: #FFFBF7;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin-bottom: 20px;

    em {
      color: #D4B48A;
      font-weight: 500;
    }
  }

  &__brand-desc {
    font-size: 15px;
    color: #D4B48A;
    line-height: 1.7;
    max-width: 320px;
  }

  &__brand-features {
    display: flex;
    flex-direction: column;
    gap: 10px;
    position: relative;
    z-index: 1;
  }

  &__brand-feature {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #D4B48A;
    font-weight: 500;
  }

  &__brand-feature-dot {
    width: 5px;
    height: 5px;
    border-radius: 9999px;
    background: #6E7E66;
    flex-shrink: 0;
  }

  &__form {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px;
    max-width: 400px;
  }

  &__form-title {
    font-family: 'Fraunces', serif;
    font-size: 32px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 6px;
    letter-spacing: -0.02em;
  }

  &__form-subtitle {
    font-size: 14px;
    color: #7A7066;
    margin-bottom: 32px;

    a {
      color: #7F4D39;
      cursor: pointer;
      font-weight: 600;
    }
  }

  &__social {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 24px;
  }

  &__social-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 12px;
    border-radius: 10px;
    border: 1.5px solid #E8E1D5;
    background: #F7F3EE;
    font-family: 'Nunito', sans-serif;
    font-size: 14px;
    font-weight: 600;
    color: #2F2918;
    cursor: pointer;
    transition: background 150ms;

    &:hover {
      background: #E8E1D5;
    }
  }

  &__social-icon {
    font-size: 16px;
  }

  &__divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #E8E1D5;
    }

    span {
      font-size: 12px;
      color: #B8AFA2;
    }
  }

  &__fields {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 28px;
  }

  &__field-row {
    display: flex;
    gap: 12px;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: 6px;

    &--half {
      flex: 1;
    }

    label {
      font-size: 13px;
      font-weight: 600;
      color: #2F2918;

      .required {
        color: #A03428;
        margin-left: 2px;
      }
    }

    input {
      width: 100%;
      padding: 12px 14px;
      background: #F7F3EE;
      border: 1.5px solid #E8E1D5;
      border-radius: 10px;
      font-size: 14px;
      color: #2F2918;
      font-family: 'Nunito', sans-serif;
      outline: none;
      transition: border-color 150ms;

      &:focus {
        border-color: #7A7066;
      }

      &::placeholder {
        color: #B8AFA2;
      }
    }
  }

  &__input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;

    input {
      padding-left: 40px;
    }
  }

  &__input-icon {
    position: absolute;
    left: 14px;
    font-size: 16px;
    color: #7A7066;
    pointer-events: none;
    z-index: 1;
  }

  &__field-input-row {
    display: flex;
    gap: 10px;

    .signup__input-wrapper {
      flex: 1;
    }
  }

  &__code-btn {
    padding: 12px 18px;
    border-radius: 10px;
    background: #2F2918;
    color: #FFFBF7;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 150ms;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  &__code-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 251, 247, 0.3);
    border-top-color: #FFFBF7;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    display: inline-block;
  }

  &__error {
    color: #A03428;
    font-size: 13px;
    padding: 8px 12px;
    background: #F0D5CE;
    border-radius: 8px;
  }

  &__submit {
    padding: 14px 32px;
    border-radius: 9999px;
    background: #AFBBA7;
    color: #2F2918;
    border: none;
    font-family: 'Nunito', sans-serif;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: all 150ms;

    &:hover:not(:disabled) {
      background: #6E7E66;
      transform: translateY(-1px);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  &__terms {
    font-size: 11px;
    color: #B8AFA2;
    text-align: center;
    line-height: 1.6;

    a {
      color: #7F4D39;
      cursor: pointer;
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
