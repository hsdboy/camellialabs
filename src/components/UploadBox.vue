<template>
  <div class="upload" v-if="!image" :class="{ 'upload--blue': blue }" @click="chooseProductPhoto">
    <span class="upload__icon">
      <img :src="icon" class="upload-icon-img" />
    </span>
    <span class="upload__title">{{ title }}</span>
    <span v-if="subtitle" class="upload__subtitle">{{ subtitle }}</span>
  </div>
  <div style="position: relative;" @click="chooseProductPhoto" v-else>
    <img class="upload__image" :src="image" />
    <Loading :show="loading" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { convertImageToBase64 } from '@/utils/imgToBase.js';
import Loading from './Loading.vue';

const props = defineProps({
  icon: {
    type: String,
    default: "☕"
  },
  title: {
    type: String,
    default: ""
  },
  subtitle: {
    type: String,
    default: ""
  },
  blue: {
    type: Boolean,
    default: false
  },
  image: {
    type: String,
    default: ""
  }
});

const emits = defineEmits(["changeBase"]);


const loading = ref(false)

const chooseProductPhoto = () => {
  // 创建文件输入元素
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';
  
  fileInput.onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    loading.value = true;
    
    try {
      // 使用 FileReader 读取文件
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Image = e.target.result;
        emits('changeBase', base64Image);
        
        setTimeout(() => {
          loading.value = false;
        }, 1000);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error reading file:', error);
      loading.value = false;
    }
    
    // 清理
    document.body.removeChild(fileInput);
  };
  
  document.body.appendChild(fileInput);
  fileInput.click();
};

</script>

<style lang="scss" scoped>
.upload {
  width: 100%;
  min-height: 130px; // converted from 260rpx
  border-radius: 7px; // converted from 14rpx
  border: 1px dashed var(--color-muted); // converted from 2rpx
  background: var(--bg-card-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 14px; // converted from 28rpx
  text-align: center;
  cursor: pointer;

  &__icon {
    font-size: 26px; // converted from 52rpx
    color: var(--color-brown);
    margin-bottom: 7px; // converted from 14rpx
    
    .upload-icon-img {
      width: 25px; // converted from 50rpx
      height: 32.5px; // converted from 65rpx
      vertical-align: middle;
    }
  }

  &__title {
    font-size: var(--font-size-base);
    color: var(--color-muted);
  }

  &__subtitle {
    margin-top: 3px; // converted from 6rpx
    font-size: 11px; // converted from 22rpx
    color: var(--color-muted);
  }

  &--blue {
    background: #d4e3e6;
    border-style: solid;
    border-color: #d4e3e6;
  }
}

.upload__image {
  width: 100%;
  min-height: 400px; // converted from 800rpx
  object-fit: cover;
}
</style>