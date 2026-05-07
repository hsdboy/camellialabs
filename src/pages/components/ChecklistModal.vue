<!-- src/components/ChecklistModal.vue -->
<template>
  <!-- 标题 -->
  <ModalCom title="Let's make sure you have everything" :visible="visible" @close="emit('close')">
    <div class="scroll-area">
      <!-- 清单列表 -->
      <div class="checklist">
        <div class="check-item" v-for="item in items" :key="item.id" :class="{ 'is-checked': item.compliant }">
          <div class="typeBox" @click="toggleCheck(item)">
            <!-- 自定义复选框 -->
            <div class="checkbox" :class="{ 'checked': item.compliant }"></div>

            <!-- 右侧内容区 -->
            <div class="content-box">
              <!-- 标签 -->
              <div class="tag required">
                <div class="dot"></div>
                <span class="tag-text">{{ item.tag.toUpperCase() }}</span>
              </div>

              <!-- 标题与描述 -->
              <span class="item-title">{{ item.title }}</span>
              <span class="item-desc">{{ item.reason }}</span>
            </div>
          </div>
          <div class="check-item secrch-item" v-if="item.compliant">
            <SearchSelect :absence="item" :selectProduct="selectProduct" @setselectProduct="(e) => selectProduct = e" />
          </div>
        </div>
      </div>
      <!-- 底部保存按钮 -->
      <div class="btn-wrap">
        <div class="save-btn" @click="handleSave">Save what I have</div>
      </div>
    </div>
  </ModalCom>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { getplanDiagnosis } from '@/api/routine';
import { addToMySkincare } from "@/api/flow";
import SearchSelect from "./SearchSelect.vue";
import ModalCom from "@/components/ModalCom.vue";
import { useStore } from 'vuex';
const store = useStore();
// 访问状态
const userInfo = computed(() => store.state.userInfo.userInfo);
const props = defineProps({
  visible: { type: Boolean, default: false }
});

const emit = defineEmits(['close']);


const close = () => {
  emit('close');
};

const handleSave = () => {
  addToMySkincareData();
  close();
};

// Mock 数据，支持通过 checked 字段控制选中状态  
const items = ref([]);
const selectProduct = ref([]);

watch(() => props.visible, () => {
  if (props.visible) {
    try {
      getplanDiagnosis({
        planId: userInfo.value.planId
      }).then(res => {
        items.value = res.absence
        selectProduct.value = res.effective;
      })
    } catch (error) {
      console.log(error);
    }
  }
}, { deep: true });


async function addToMySkincareData() {
  store.commit('userInfo/updateUserQuesInfo', { products: selectProduct.value });
  const mids = selectProduct.value.map(item => item.mid);
  try {
    let res = await addToMySkincare({
      cosmeticIds: mids
    })
    // 替换uni.showToast为浏览器原生API或其他UI提示
    alert('Operation successful.');
  } catch (e) {
  }
}


const toggleCheck = (item) => {
  item.compliant = !item.compliant;
};  
</script>

<style scoped lang="scss">
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 12px;
}

.modal-content {
  width: 800px;
  height: 80vh;
  background-color: #FFFFFF;
  border-radius: 20px;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 14px;
  font-size: 18px;
  color: #A0AC94;
  padding: 5px;
  z-index: 10;
  cursor: pointer;
}

.scroll-area {
  overflow-y: auto;
  padding: 24px 16px 20px;
  box-sizing: border-box;
  flex: 1;
}

.title {
  height: 60px;
  line-height: 60px;
  display: block;
  font-size: 18px; // converted from 52rpx
  font-weight: bold;
  color: #000000;
  padding: 0 20px;
}

/* 列表项样式 */
.checklist {
  margin-bottom: 12px;
}

.check-item {
  background-color: #FAF4EB;
  border: 2px solid transparent; // converted from 2rpx
  border-radius: 20px;
  padding: 16px 14px; // converted from 32rpx 28rpx
  margin-bottom: 12px; // converted from 24rpx
  transition: all 0.2s;
  cursor: pointer;

  &.secrch-item {
    background-color: #FFFFFF;
    margin-top: 10px;
  }

  .typeBox {
    display: flex;
    align-items: flex-start;
  }

  /* 选中状态下外层卡片带绿色边框 */
  &.is-checked {
    border-color: #A0AC94;
  }
}

/* 自定义复选框 */
.checkbox {
  width: 16px; // converted from 32rpx
  height: 16px; // converted from 32rpx
  border-radius: 50%; // converted from 6rpx
  border: 2px solid #C4C4C4; // converted from 2rpx
  background-color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px; // converted from 24rpx
  margin-top: 4px; // converted from 4rpx
  /* 与右侧标签对齐 */
  transition: all 0.2s;
  flex-shrink: 0;

  &.checked {
    background-color: #AAB6A2;
    border-color: #AAB6A2;

    /* 纯 CSS 画勾号 */
    &::after {
      content: '';
      width: 6px; // converted from 10rpx
      height: 8px; // converted from 16rpx
      border: solid white;
      border-width: 0 2px 2px 0; // converted from 0 4rpx 4rpx 0
      transform: rotate(45deg);
      margin-bottom: 4px; // converted from 4rpx
    }
  }
}

.content-box {
  flex: 1;
}

/* 标签样式 */
.tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px; // converted from 4rpx 12rpx
  border-radius: 8px; // converted from 8rpx
  margin-bottom: 16px; // converted from 16rpx

  .dot {
    width: 10px; // converted from 10rpx
    height: 10px; // converted from 10rpx
    border-radius: 50%;
    margin-right: 8px; // converted from 8rpx
  }

  .tag-text {
    font-size: 14px; // converted from 18rpx
    font-weight: 700;
    letter-spacing: 0.5px; // converted from 0.5rpx
  }

  &.required {
    background-color: #E2ECD8;

    .dot {
      background-color: #38602E;
    }

    .tag-text {
      color: #38602E;
    }
  }

  &.optional {
    background-color: #DDEBF4;

    .dot {
      background-color: #205C80;
    }

    .tag-text {
      color: #205C80;
    }
  }
}

.item-title {
  display: block;
  font-size: 16px; // converted from 30rpx
  color: #3F312B;
  font-weight: 400;
  margin-bottom: 12px; // converted from 12rpx
}

.item-desc {
  display: block;
  font-size: 14px; // converted from 26rpx
  color: #847970;
  line-height: 1.4;
}

</style>
