<!-- src/components/UpdateGoalsModal.vue -->
<template>
  <div class="modal-mask" v-if="visible" @click="close">
    <div class="modal-content animate-top" @click.stop :style="{ animationDelay: '0.1s' }">
      <Loading :show="goadLoading" />
      <!-- 关闭按钮 -->
      <div class="close-btn" @click="close">✕</div>

      <!-- 头部 -->
      <div class="header">
        <span class="title">Update your goals</span>
        <span class="subtitle">Pick up to 3 goals</span>
      </div>

      <!-- 列表内容 -->
      <div class="list-container">
        <div class="goal-item" v-for="goal in goals" :key="goal.id" :class="{ active: selectedIds.includes(goal.id) }"
          @click="toggleSelection(goal.id)">
          <div class="item-left">
            <!-- 复选框 -->
            <div class="checkbox" :class="{ active: selectedIds.includes(goal.id) }">
              <span class="check-icon" v-if="selectedIds.includes(goal.id)">✓</span>
            </div>
            <!-- 图标 -->
            <span class="goal-icon">
              <img :src="goal.icon" :style="{ width: goal.w + 'px', height: goal.h + 'px' }" class="goal-img" />
            </span>
            <!-- 文字 -->
            <span class="goal-text">{{ goal.label }}</span>
          </div>

          <!-- 信息提示按钮 -->
          <div class="info-icon">i</div>
        </div>
      </div>

      <div class="btn-wrap">
        <div class="save-btn" :class="{ 'is-active': selectedIds.length > 0 }" @click="handleUpdate">Update</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue';
import { getPlanGoals } from "@/api";
import { commitProfile } from "@/api/flow.js"
import { useStore } from 'vuex';
const store = useStore();

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'update']);

const userQuesInfo = computed(() => ({ ...store.state.userInfo.userQuesInfo }));
const selectedIds = ref([]);

const goadLoading = ref(false)
// 模拟选项数据及图标  
const goals = ref([]);

const fetchGoals = async () => {
  goadLoading.value = true;
  try {
    const res = await getPlanGoals();
    goals.value = res.map(item => ({
      key: item.goalCode,
      label: item.goalName,
      icon: item.goalIconUrl,
      w: 30,
      h: 30,
      description: item.description,
      ...item
    }));
    goadLoading.value = false;
  } catch (e) {
    console.error('Fetch goals error:', e);
  } finally {
    goadLoading.value = false;
  }
};

onMounted(() => {
  fetchGoals();
})

watch(() => [props.visible, userQuesInfo.value], () => {
  if (props.visible) {
    selectedIds.value = userQuesInfo.value.skinGoals;
  }
}, { deep: true, immediate: true });

const toggleSelection = (key) => {
  const index = selectedIds.value.indexOf(key);
  if (index > -1) {
    selectedIds.value.splice(index, 1);
  } else {
    console.log(selectedIds.value)
    // 限制最多选 3 个  
    if (selectedIds.value.length < 3) {
      selectedIds.value.push(key);
    } else {
      alert('Pick up to 3 goals');
    }
  }
};

const close = () => {
  emit('close');
};

const handleUpdate = async () => {
  if (selectedIds.value.length === 0) return;
  try {
    close();
    const res = await commitProfile({
      ...userQuesInfo.value,
      skinGoals: selectedIds.value
    });
    store.commit('userInfo/updateUserQuesInfo', { skinGoals: selectedIds.value });
    emit('update', selectedIds.value);
  } catch (error) {
  }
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
  min-height: 400px; // converted from 800rpx
  background-color: #FFFFFF;
  border-radius: 12px; // converted from 24rpx
  padding: 20px 16px; // converted from 40rpx 32rpx
  position: relative;
  box-sizing: border-box;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 16px; // converted from 32rpx
  right: 16px; // converted from 32rpx
  font-size: 18px; // converted from 36rpx
  color: #A0AC94;
  padding: 5px; // converted from 10rpx
  line-height: 1;
}

.header {
  margin-bottom: 16px; // converted from 32rpx

  .title {
    display: block;
    font-family: var(--font-family-display);
    font-size: 24px; // converted from 48rpx
    font-weight: bold;
    color: #000000;
    margin-bottom: 4px; // converted from 8rpx
    margin-right: 30px; // converted from 60rpx
    /* 防止与关闭按钮重叠 */
  }

  .subtitle {
    display: block;
    font-size: 14px; // converted from 28rpx
    color: #847970;
  }
}

.list-container {
  max-height: 60vh;
  /* 限制最大高度，超出可滚动 */
  margin-bottom: 16px; // converted from 32rpx
  overflow-y: auto;
}

.goal-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #FAF3E7;
  border: 1px solid transparent; // converted from 2rpx
  border-radius: 10px; // converted from 20rpx
  padding: 12px 14px; // converted from 24rpx 28rpx
  margin-bottom: 10px; // converted from 20rpx
  transition: all 0.2s ease;
  cursor: pointer;

  &.active {
    border-color: #A0AC94;
  }

  &:last-child {
    margin-bottom: 0;
  }
}

.item-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.checkbox {
  width: 16px; // converted from 32rpx
  height: 16px; // converted from 32rpx
  border: 1px solid #CFC7BD; // converted from 2rpx
  border-radius: 3px; // converted from 6rpx
  background-color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px; // converted from 20rpx
  flex-shrink: 0;

  &.active {
    background-color: #A0AC94;
    border-color: #A0AC94;
  }

  .check-icon {
    color: #FFFFFF;
    font-size: 12px; // converted from 24rpx
    font-weight: bold;
    line-height: 1;
  }
}

.goal-icon {
  font-size: 16px; // converted from 32rpx
  color: #6B5D54;
  margin-right: 8px; // converted from 16rpx
  flex-shrink: 0;

  .goal-img {
    vertical-align: middle;
  }
}

.goal-text {
  font-size: 14px; // converted from 28rpx
  color: #3F312B;
  font-weight: 400;
}

.info-icon {
  width: 16px; // converted from 32rpx
  height: 16px; // converted from 32rpx
  border-radius: 50%;
  border: 1px solid #7B8F80; // converted from 2rpx
  color: #7B8F80;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px; // converted from 20rpx
  font-family: serif;
  font-style: italic;
  font-weight: bold;
  flex-shrink: 0;
  margin-left: 10px; // converted from 20rpx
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
  cursor: pointer;

  &.is-active {
    background-color: var(--color-primary);
    /* 选中后变为深色 */
    color: #FFFFFF;

    &:active {
      background-color: var(--color-weight);
    }
  }
}
</style>