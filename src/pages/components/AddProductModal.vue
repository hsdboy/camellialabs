<!-- src/components/AddProductModal.vue -->
<template>
  <div class="content">
    <SearchSelect :selectProduct="form.productSearch" @setselectProduct="handleSelectionChange"
      prefix="/static/svgIcon/search.svg" />
    <div class="or-line">
      <div class="or-line__bar"></div>
      <span class="or-line__text">or</span>
      <div class="or-line__bar"></div>
    </div>
    <UploadBox :icon="'/assets/icons/shuiping.svg'" title="Take a picture of your product"
      @changeBase="afterUploadProductPhoto" :class="`${direction}-animate-in`" :style="{ animationDelay: '0.3s' }"
      image="" />
    <!-- 底部按钮 -->
    <div class="footer">
      <div class="update-btn" :class="{ 'is-active': form.productSearch.length > 0 }" @click="handleConfirm(false)">
        Confirm
      </div>
    </div>
  </div>
  <ModalCom :visible="showDetectionModal" @close="showDetectionModal = false">
    <div class="detection-popup">
      <Loading :show="isDetecting" :opacity="0.8" />
      <span class="detection-popup__title">Product Detected</span>

      <div class="detection-popup__image-wrapper">
        <img :src="detectionResult.imageBase64" class="detection-popup__image" />
      </div>

      <div class="detection-popup__info">
        <span class="detection-popup__brand">{{ detectionResult.brandNameEn }}</span>
        <span class="detection-popup__name">{{ detectionResult.nameEn }}</span>
      </div>

      <div class="detection-popup__actions">
        <div class="btn-wrap">
          <div class="save-btn" @click="handleSave">Save what I have</div>
        </div>
        <div class="detection-popup__cancel" @click="showDetectionModal = false">Not my product</div>
      </div>
    </div>
  </ModalCom>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import SearchSelect from "./SearchSelect.vue";
import UploadBox from "@/components/UploadBox.vue";
import ProductCard from "@/components/ProductCard.vue";
import ModalCom from "@/components/ModalCom.vue";
import { uploadProductImage } from "@/api/flow.js";

// 添加缺失的响应式变量
const direction = ref('vertical');

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  initialProducts: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['close', 'confirm']);

const form = reactive({
  productSearch: [],
});

watch(() => props.initialProducts, (newVal) => {
  if (newVal?.length) {
    form.productSearch = [...props.initialProducts];
  }
}, { immediate: true });


const handleSelectionChange = (key) => {
  console.log('Selected product:', key);
  form.productSearch = key;
}


const showDetectionModal = ref(false);
const isDetecting = ref(false);
const detectionResult = reactive({
  imageBase64: "",
  nameEn: "",
  brandNameEn: "",
  mid: ""
});

const afterUploadProductPhoto = async (base64Image) => {
  try {
    isDetecting.value = true;
    showDetectionModal.value = true;

    detectionResult.imageBase64 = base64Image;
    detectionResult.nameEn = "";
    detectionResult.brandNameEn = "";
    detectionResult.mid = "";

    const res = await uploadProductImage({ photoUrl: base64Image }) // 修改参数名从photoUrl到photo
    const product = res.result || res;

    detectionResult.imageBase64 = base64Image;
    detectionResult.nameEn = product.nameEn || "Unknown Product";
    detectionResult.brandNameEn = product.brandNameEn || "Unknown Brand";
    detectionResult.mid = product.mid;

  } catch (error) {
    console.error('uploadProductImage error:', error);
    // alert(error?.msg || "Upload failed"); // 替换uni.showToast为浏览器alert
    showDetectionModal.value = false;
  } finally {
    isDetecting.value = false;
  }
}

const confirmDetection = async () => {
  const productToAdd = {
    id: detectionResult.mid + '',
    mid: detectionResult.mid,
    nameEn: detectionResult.nameEn,
    brandNameEn: detectionResult.brandNameEn,
    img: detectionResult.imageBase64,
    lastCategoryNameEn: "Detected"
  };

  const existing = form.productSearch.find(p => p.mid === productToAdd.mid || p.id === productToAdd.id);
  if (!existing) {
    form.productSearch.push(productToAdd);
  }
  showDetectionModal.value = false;
};

const handleConfirm = (showVisible) => {
  emit('confirm', form.productSearch, showVisible);
};

const close = () => {
  emit('close');
};
</script>

<style scoped lang="scss">
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px; // converted from 40rpx
}

.modal-content {
  width: 100%;
  max-height: 60vh;
  display: flex;
  flex-direction: column;
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 24px 20px; // converted from 48rpx 40rpx
  position: relative;
  box-sizing: border-box;
}

.close-btn {
  position: absolute;
  top: 16px; // converted from 32rpx
  right: 16px; // converted from 32rpx
  font-size: 18px; // converted from 36rpx
  color: #b6c2af;
  padding: 5px; // converted from 10rpx
  line-height: 1;
}

.title {
  display: block;
  font-family: 'Fraunces', Georgia, "Times New Roman", serif;
  font-size: 24px; // converted from 48rpx
  font-weight: 700;
  color: #3F312B;
  margin-bottom: 16px; // converted from 32rpx
}

/* 搜索区域 */
.search-section {
  margin-bottom: 16px; // converted from 32rpx
}

.label {
  display: block;
  font-size: 28rpx;
  color: #3F312B;
  margin-bottom: 16rpx;
}

.input-wrap {
  display: flex;
  align-items: center;
  border: 1px solid #e7d8bf; // converted from 2rpx
  border-radius: 6px; // converted from 12rpx
  padding: 0 12px; // converted from 24rpx
  height: 40px; // converted from 80rpx
  background-color: #FFFFFF;
}

.content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

/* 用 CSS 画一个输入框左侧的小图标（类似扫描框/小信封） */
.icon-scanner {
  width: 16px; // converted from 32rpx
  height: 12px; // converted from 24rpx
  border: 2px solid #847970; // converted from 3rpx
  border-radius: 2px; // converted from 4rpx
  margin-right: 8px; // converted from 16rpx
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;

  .scanner-inner {
    width: 8px; // converted from 16rpx
    height: 2px; // converted from 3rpx
    background-color: #847970;
    border-radius: 1px; // converted from 2rpx
  }
}

.input-box {
  flex: 1;
  height: 100%;
  font-size: 16px;
  color: #3F312B;
}

/* 分割线 */
.or-line {
  display: flex;
  align-items: center;
  margin: 20px 0; // converted from 32rpx bottom margin

  &__bar {
    flex: 1;
    height: 1px; // converted from 2rpx
    background-color: #EAE2D3;
  }

  &__text {
    margin: 0 12px; // converted from 24rpx
    font-size: 13px; // converted from 26rpx
    color: #3F312B;
  }
}

/* 拍照区域 */
.camera-section {
  background-color: #F5F0E8;
  border: 1px dashed #847970; // converted from 2rpx
  border-radius: 6px; // converted from 12rpx
  padding: 30px 0; // converted from 60rpx
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* 用纯 CSS 画广口瓶图标 */
.icon-jar {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 10px; // converted from 20rpx

  .jar-cap {
    width: 13px; // converted from 26rpx
    height: 5px; // converted from 10rpx
    border: 2px solid #3F312B; // converted from 4rpx
    border-bottom: none;
    border-radius: 2px 2px 0 0; // converted from 4rpx
  }

  .jar-body {
    width: 22px; // converted from 44rpx
    height: 20px; // converted from 40rpx
    border: 2px solid #3F312B; // converted from 4rpx
    border-radius: 3px; // converted from 6rpx
    background-color: #F5F0E8;
    position: relative;
    overflow: hidden;

    /* 瓶子中间的粗线横条 */
    &::after {
      content: '';
      position: absolute;
      top: 5px; // converted from 10rpx
      left: 0;
      width: 100%;
      height: 2px; // converted from 4rpx
      background-color: #3F312B;
    }

    /* 瓶子底部的深色填充 */
    .jar-fill {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 9px; // converted from 18rpx
      background-color: #E2CFB4;
      /* 淡淡的卡其色填充物 */
    }
  }
}

.camera-text {
  font-size: 16px;
  color: #A49A8F;
}


.productList {
  width: 100%;
  margin: 16px auto;
}


.footer {
  width: 100%;
}

.update-btn {
  width: 100%;
  height: 45px; // converted from 90rpx
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #E8E5DF;
  /* 默认不可用灰色 */
  color: #A49A8F;
  border-radius: 23px; // converted from 45rpx
  font-size: 15px; // converted from 30rpx
  font-weight: 500;
  transition: all 0.2s ease;

  &.is-active {
    background-color: #b6c2af;
    /* 选中后变为深色 */
    color: #FFFFFF;

    :active {
      background-color: #847970;
    }
  }
}

.detection-popup {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5px 5px 10px; // converted from 10rpx 10rpx 20rpx

  &__title {
    font-family: 'Fraunces', Georgia, "Times New Roman", serif;
    font-size: 20px; // converted from 40rpx
    color: #3F312B;
    margin-bottom: 15px; // converted from 30rpx
    font-weight: 600;
  }

  &__image-wrapper {
    width: 160px; // converted from 320rpx
    height: 160px; // converted from 320rpx
    border-radius: 12px; // converted from 24rpx
    overflow: hidden;
    margin-bottom: 17px; // converted from 34rpx
    background: #f5f0e8;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05); // converted from 0 8rpx 20rpx
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__info {
    text-align: center;
    margin-bottom: 25px; // converted from 50rpx
    padding: 0 10px; // converted from 20rpx
  }

  &__brand {
    display: block;
    font-size: 12px; // converted from 24rpx
    color: #A49A8F;
    text-transform: uppercase;
    letter-spacing: 1px; // converted from 2rpx
    margin-bottom: 4px; // converted from 8rpx
  }

  &__name {
    display: block;
    font-size: 17px; // converted from 34rpx
    color: #3F312B;
    font-weight: 500;
    line-height: 1.3;
  }

  &__actions {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px; // converted from 24rpx
  }

  &__cancel {
    font-size: 13px; // converted from 26rpx
    color: #A49A8F;
    text-align: center;
    padding: 5px; // converted from 10rpx
    text-decoration: underline;
    cursor: pointer;
  }
}
</style>