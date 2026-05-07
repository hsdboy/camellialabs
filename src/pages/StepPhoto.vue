<template>
  <OnboardingShell :step="3" :total="9" @next="handleNext" @back="handleBack" :next-label="isUploaded ? 'Continue' : 'Take a photo'" :hide-footer-back="true" secondary-label="Skip for now" @secondary="router.push('/stepquestions')">
    <CamelliaLoading :show="loading" :fullscreen="true" />
    <div class="step-photo">
      <Eyebrow text="Step 3 of 7" />
      <h1 class="step-photo__title">Let’s read your skin.</h1>
      <p class="step-photo__desc">
        A quick photo helps us understand your texture, pore patterns, and where your skin needs support most.
      </p>

      <div class="step-photo__upload" @click="triggerUpload">
        <div class="upload-icon">
           <img v-if="facePhoto" :src="facePhoto" class="preview-img" />
           <span v-else>📷</span>
        </div>
        <span v-if="!facePhoto">Position your face here</span>
        <span v-else>Retake photo</span>
        <input type="file" ref="fileInput" @change="handleFileChange" accept="image/*" hidden capture="user" />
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
  </OnboardingShell>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import OnboardingShell from '@/components/OnboardingShell.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import CamelliaLoading from '@/components/CamelliaLoading.vue'
import { uploadFace } from '@/api/flow.js'
import { convertImageToBase64 } from '@/utils/imgToBase'

const router = useRouter()
const store = useStore()

const loading = ref(false)
const fileInput = ref(null)
const facePhoto = ref('')
const isUploaded = ref(false)

const photoTips = [
  "Natural light — face a window if you can",
  "Clean face, no makeup or products applied",
  "Camera straight on, at eye level",
  "No filters, flash, or harsh shadows",
  "Hair back so your full face is visible"
]

const triggerUpload = () => {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const tempUrl = URL.createObjectURL(file)
  convertImageToBase64(tempUrl, (base64) => {
    afterUploadFace(base64)
  })
  e.target.value = ''
}

const afterUploadFace = async (base64Image) => {
  facePhoto.value = base64Image
  loading.value = true
  try {
    const res = await uploadFace({ imageBase64: base64Image })
    store.commit('userInfo/updateUserQuesInfo', { skinInfo: JSON.stringify(res.result || res) })
    isUploaded.value = true
  } catch (error) {
    console.error('uploadFace error:', error)
    alert("Analysis failed")
  } finally {
    loading.value = false
  }
}

const handleNext = () => {
  if (!isUploaded.value) {
    triggerUpload()
  } else {
    router.push('/stepquestions')
  }
}

const handleBack = () => {
  router.push('/stepproducts')
}
</script>

<style lang="scss" scoped>
.step-photo {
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
    margin-bottom: 40px;
  }

  &__upload {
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

  &__tips {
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
}
</style>
