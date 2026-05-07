<!-- src/components/SwapProductModal.vue -->
<template>
    <ModalCom :title="`Swap ${title}`" :visible="visible" @close="close">
        <div class="scroll-area">

            <!-- 区域 1：拥有的相似产品 -->
            <div class="section">
                <span class="section-title">Similar products you own</span>

                <div class="product-card" v-for="(item, index) in ownProducts" :key="'own' + index">
                    <div class="card-top">
                        <div class="img-box">
                            <img v-if="item.img" :src="item.img || '@/static/imgs/product.png'" class="img-tag" />
                            <div v-else class="letter-badge">
                                {{ item.nameEn ? item.nameEn.charAt(0).toUpperCase() : 'P' }}
                            </div>
                        </div>

                        <div class="info-box">
                            <span class="product-name">{{ item.nameEn || item.name }}</span>
                            <div class="tag" v-if="item.tags">
                                <span class="tag-icon">ⓘ</span>
                                <span class="tag-text">{{ item.tags }}</span>
                            </div>
                        </div>
                    </div>
                    <div class="card-bottom double">
                        <div class="btn-outline" @click="onSwap(item)">{{ item.leftBtn || 'Swap In' }}</div>
                        <div class="btn-text" @click="onRemove(item)">{{ item.rightBtn || 'Remove from library' }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- 区域 2：推荐的相似产品 -->
            <div class="section">
                <span class="section-title">Similar recommended products</span>

                <div class="product-card" v-for="(item, index) in recommendedProducts" :key="'rec' + index">
                    <div class="card-top">
                        <div class="img-box">
                            <img v-if="item.img" :src="item.img || '@/static/imgs/product.png'" class="img-tag" />
                            <div v-else class="letter-badge">
                                {{ item.nameEn ? item.nameEn.charAt(0).toUpperCase() : 'P' }}
                            </div>
                        </div>
                        <div class="info-box">
                            <span class="product-name">{{ item.nameEn || item.name }}</span>
                            <div class="tag" v-if="item.tags">
                                <span class="tag-icon">ⓘ</span>
                                <span class="tag-text">{{ item.tags }}</span>
                            </div>
                        </div>
                    </div>
                    <div class="card-bottom double">
                        <div class="btn-outline" @click="onBrowse(item)">{{ item.leftBtn || 'Browse retailers' }}
                        </div>
                        <div class="btn-text" @click="onSwap(item)">{{ item.rightBtn || 'I have this product' }}
                        </div>
                    </div>
                </div>
            </div>

            <div class="safe-bottom"></div>
        </div>
    </ModalCom>
</template>

<script setup>
import ModalCom from '@/components/ModalCom.vue'
const props = defineProps({
    visible: { type: Boolean, default: false },
    title: { type: String, default: 'Swap Product' },
    ownProducts: { type: Array, default: () => [] },
    recommendedProducts: { type: Array, default: () => [] }
});

const emit = defineEmits(['close', 'swap', 'remove', 'browse']);
const close = () => { emit('close'); };

const onSwap = (item) => {
    emit('swap', item.mid);
};

const onRemove = (item) => {
    emit('remove', item.skincareDetailId);
};

const onBrowse = (item) => {
    emit('browse', item);
};

</script>

<style scoped lang="scss">
.scroll-area {
    overflow-y: auto;
    padding: 24px 16px 0; // converted from 48rpx 32rpx 0
    box-sizing: border-box;
    flex: 1;
}

.section {
    margin-bottom: 20px; // converted from 40rpx
}

.section-title {
    display: block;
    font-size: 14px; // converted from 28rpx
    font-weight: 600;
    color: #847970;
    margin-bottom: 10px; // converted from 20rpx
}

.product-card {
    background-color: #F8F1E2;
    border-radius: 8px; // converted from 16rpx
    padding: 14px; // converted from 28rpx
    margin-bottom: 10px; // converted from 20rpx
}

.card-top {
    display: flex;
    margin-bottom: 14px; // converted from 28rpx
}

.img-box {
    width: 48px; // converted from 96rpx
    height: 48px; // converted from 96rpx
    background-color: #FFFFFF;
    border-radius: 12px; // converted from 12rpx
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px; // converted from 24rpx
    flex-shrink: 0;
    
    .img-tag {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: inherit;
    }
}

.info-box {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.product-name {
    font-size: 15px; // converted from 30rpx
    color: #3F312B;
    margin-bottom: 6px; // converted from 12rpx
    line-height: 1.3;
}

.tag {
    display: inline-flex;
    align-items: center;
    background-color: #FFFFFF;
    border: 1px solid #EAE2D3; // converted from 2rpx
    border-radius: 8px; // converted from 8rpx
    padding: 2px 5px; // converted from 4rpx 10rpx (approximation)
    align-self: flex-start;
}

.tag-icon {
    font-size: 10px; // converted from 20rpx
    color: #9A6B56;
    margin-right: 3px; // converted from 6rpx
}

.tag-text {
    font-size: 9px; // converted from 18rpx
    color: #847970;
    font-weight: 600;
    letter-spacing: 0.25px; // converted from 0.5rpx
}

/* 底部按钮区 */
.card-bottom.double {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px; // converted from 20rpx
}

.card-bottom.single {
    display: block;
}

.btn-outline {
    flex: 1;
    height: 36px; // converted from 72rpx
    border: 1px solid #C4CCBB; // converted from 2rpx
    border-radius: 36px; // converted from 36rpx
    display: flex;
    align-items: center;
    justify-content: center;
    color: #8A9980;
    font-size: 13px; // converted from 26rpx
    font-weight: 500;

    &.full-width {
        width: 100%;
    }
}

.btn-text {
    flex: 1;
    text-align: center;
    color: #7A876B;
    font-size: 13px; // converted from 26rpx
    font-weight: 600;
}

.safe-bottom {
    height: 40px; // converted from 40rpx
}
</style>