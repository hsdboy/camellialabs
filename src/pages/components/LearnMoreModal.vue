<!-- src/components/LearnMoreModal.vue -->
<template>
  <ModalCom :visible="visible" @close="close" title="Learn more about preventing fine lines">
    <Loading :show="goalDetailLoading" />
    <div class="scroll-area">
      <!-- 头部 -->
      <div class="header">
        These actives help achieve this goal by boosting collagen and reducing visible signs of
        aging.
      </div>

      <!-- 当前流程中的产品 -->
      <div class="routine-section">
        <span class="section-title">In your routine</span>

        <div class="product-item" v-for="(item, index) in goalDetail.routineProducts" :key="index">
          <!-- 左侧 CSS 商品图 -->
          <div class="img-box">
            <img v-if="item.img" :src="item.img || '@/static/imgs/product.png'" class="product-img" />
            <div v-else class="letter-badge">
              {{ item?.nameEn ? item?.nameEn.charAt(0).toUpperCase() : 'P' }}
            </div>
          </div>

          <!-- 右侧信息 -->
          <div class="info">
            <span class="product-name">{{ item.nameEn }}</span>
            <div class="tag">
              <span class="tag-icon">ⓘ</span>
              <span class="tag-text">{{ item.lastCategoryNameEn }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 其他有效成分提示框 -->
      <div class="info-box">
        <!-- 左上角图标 -->
        <div class="icon-wrap">
          <span class="info-icon">i</span>
        </div>

        <!-- 右侧内容 -->
        <div class="info-content">
          <span class="info-title">OTHER EFFECTIVE INGREDIENTS</span>

          <div class="ingredient-block" v-for="item in goalDetail.ingredients">
            <span class="ingredient-desc">{{ item?.active }}</span>
            <span class="example-label">Example products:</span>
            <div class="list">
              <span class="list-item" v-for="p in item.productNames">• {{ p }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部留白 -->
      <div class="safe-bottom"></div>
    </div>
  </ModalCom>
</template>

<script setup>
import ModalCom from '@/components/ModalCom.vue';
defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  goalDetail: {
    type: Object,
    default: () => ({})
  },
  goalDetailLoading: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close']);

const close = () => {
  emit('close');
};

// Mock 弹窗内的产品数据  
const products = [
  {
    name: 'Apothekari A is for Anti-Aging',
    tag: 'COLLAGEN BOOSTER'
  },
  {
    name: 'SkinCeuticals C E Ferulic',
    tag: 'VITAMIN C ANTIOXIDANT + BRIGHTENING'
  }
];  
</script>

<style scoped lang="scss">

.scroll-area {
  overflow-y: auto;
  padding: 12px 16px; // converted from 48rpx 32rpx
  box-sizing: border-box;
  flex: 1;
}

.header {
  margin-bottom: 20px; // converted from 40rpx
  padding-right: 20px; // converted from 40rpx
  /* 给关闭按钮留空间 */

  .title {
    display: block;
    font-family: var(--font-family-display);
    font-size: 26px; // converted from 52rpx
    font-weight: var(--font-weight-bold);
    color: var(--color-brown);
    line-height: 1.15;
    margin-bottom: var(--spacing-md);
  }

  .subtitle {
    display: block;
    font-size: var(--font-size-md);
    color: var(--color-muted);
    line-height: 1.4;
  }
}

.routine-section {
  margin-bottom: 20px; // converted from 40rpx
}

.section-title {
  display: block;
  font-size: 13px; // converted from 26rpx
  font-weight: var(--font-weight-semibold);
  color: var(--color-muted);
  margin-bottom: var(--spacing-md);
}

/* 简化版产品卡片 */
.product-item {
  display: flex;
  background-color: var(--bg-card-soft);
  border-radius: var(--radius-sm);
  padding: 12px; // converted from 24rpx
  margin-bottom: var(--spacing-md);

  &:last-child {
    margin-bottom: 0;
  }
}

.img-box {
  width: 44px; // converted from 88rpx
  height: 44px; // converted from 88rpx
  background-color: #FFFFFF;
  border-radius: 6px; // converted from 12rpx
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px; // converted from 24rpx
  flex-shrink: 0;

  .product-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: inherit;
  }
}

.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.product-name {
  font-size: 15px; // converted from 30rpx
  color: var(--color-brown);
  font-weight: var(--font-weight-normal);
  margin-bottom: 6px; // converted from 12rpx
}

.tag {
  display: inline-flex;
  align-items: center;
  background-color: #FFFFFF;
  border: 1px solid var(--border-light); // converted from 2rpx
  border-radius: 4px; // converted from 8rpx
  padding: 3px 6px; // converted from 6rpx 12rpx
  align-self: flex-start;
  /* 随内容宽度 */
}

.tag-icon {
  font-size: 10px; // converted from 20rpx
  color: #A49A8F;
  margin-right: 3px; // converted from 6rpx
}

.tag-text {
  font-size: 9px; // converted from 18rpx
  color: var(--color-muted);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.25px; // converted from 0.5rpx
}

/* 蓝绿色信息提示框 */
.info-box {
  background-color: #DDE6E4;
  /* 低饱和度蓝绿/灰绿色 */
  border-radius: var(--radius-sm);
  padding: 16px; // converted from 32rpx
  display: flex;
  align-items: flex-start;
}

.icon-wrap {
  width: 18px; // converted from 36rpx
  height: 18px; // converted from 36rpx
  border-radius: 50%;
  border: 1px solid var(--color-brown); // converted from 2rpx
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px; // converted from 20rpx
  flex-shrink: 0;
  margin-top: -1px; // converted from -2rpx

  .info-icon {
    font-size: 11px; // converted from 22rpx
    color: var(--color-brown);
    font-family: serif;
    font-style: italic;
    font-weight: bold;
  }
}

.info-content {
  flex: 1;
}

.info-title {
  display: block;
  font-size: 10px; // converted from 20rpx
  color: var(--color-muted);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.25px; // converted from 0.5rpx
  margin-bottom: var(--spacing-md);
  margin-top: 3px; // converted from 6rpx
}

.ingredient-block {
  margin-bottom: 12px; // converted from 24rpx

  &:last-child {
    margin-bottom: 0;
  }
}

.ingredient-desc {
  display: block;
  font-size: 13px; // converted from 26rpx
  color: var(--color-brown);
  line-height: 1.4;
  margin-bottom: 4px; // converted from 8rpx
}

.example-label {
  display: block;
  font-size: 13px; // converted from 26rpx
  color: var(--color-brown);
  margin-bottom: 4px; // converted from 8rpx
}

.list {
  display: flex;
  flex-direction: column;
}

.list-item {
  font-size: 13px; // converted from 26rpx
  color: var(--color-brown);
  line-height: 1.4;
  padding-left: 8px; // converted from 16rpx
  /* 制造缩进感 */
}

.safe-bottom {
  height: 20px; // converted from 40rpx
}
</style>