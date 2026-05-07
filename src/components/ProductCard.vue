<!-- src/components/ProductCard.vue -->
<template>
    <div class="product-card">
        <div class="card-top">
            <!-- 左侧 CSS 模拟商品图 -->
            <div class="img-box">
                <img v-if="record?.img" :src="record?.img || '@/static/imgs/product.png'" class="product-img" />
                <div v-else class="letter-badge">
                    {{ record?.nameEn ? record?.nameEn.charAt(0).toUpperCase() : 'P' }}
                </div>
            </div>

            <!-- 右侧商品信息 -->
            <div class="info">
                <div class="title-row">
                    <span class="title">{{ record?.nameEn || '-' }}</span>
                    <img @click="emits('close')" :src="'@/static/svgIcon/x.svg'" class="close-icon" />
                </div>

                <div class="tags-row">
                    <div class="tag" v-for="(tag, index) in tags" :key="index">
                        <span class="tag-icon">
                            <img :src="tag.icon" class="tag-icon-img" />
                        </span>
                        <span class="tag-text">{{ tag.text }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
defineProps({
    record: { type: Object, default: () => ({}) },
    tags: { type: Array, default: () => [] },
});

const emits = defineEmits(['close']);
</script>

<style scoped lang="scss">
.product-card {
    background-color: #f8efdf;
    border: 1px solid #EAE2D3; // converted from 1rpx
    border-radius: 12px;
    padding: 12px;
    margin-bottom: 12px;
}

.card-top {
    display: flex;
    position: relative;
}


.img-box {
    width: 48px; // converted from 96rpx
    height: 48px; // converted from 96rpx
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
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
}

.title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
}

.title {
    font-size: 16px; // converted from 32rpx
    color: #2F2918;
    font-weight: 500;
    line-height: 1.3;
    padding-right: 12px;
}

.close-icon {
    width: 20px; // converted from 40rpx
    height: 20px;
    cursor: pointer;
}

.tags-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.tag {
    display: flex;
    align-items: center;
    background-color: #f8efdf;
    border: 1px solid #EAE2D3; // converted from 2rpx
    border-radius: 8px;
    padding: 3px 12px; // converted from 6rpx
}

.tag-icon {
    height: 13px; // converted from 26rpx
    font-size: 13px;
    color: #847970;
    margin-right: 3px; // converted from 6rpx

    .tag-icon-img {
        width: 10px; // converted from 20rpx
        height: 13px; // converted from 26rpx
        vertical-align: middle;
    }
}

.tag-text {
    font-size: 9px; // converted from 18rpx
    color: #847970;
    font-weight: 600;
    letter-spacing: 0.25px; // converted from 0.5rpx
}

.card-bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

.action-btn {
    flex: 1;
    height: 31px; // converted from 62rpx
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px; // converted from 28rpx
    border-radius: 16px; // converted from 32rpx
    transition: opacity 0.2s;

    &.outline {
        background-color: #f8efdf;
        border: 1px solid #EAE2D3; // converted from 2rpx
        color: #2F2918;
        font-weight: 500;
    }

    &.text {
        background-color: transparent;
        color: #2F2918;
        font-weight: 600;
        border: none;
    }
}
</style>