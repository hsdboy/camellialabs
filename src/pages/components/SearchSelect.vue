<template>
    <div class="multi-search-container">
        <!-- 模拟的输入框容器 (可点击聚焦) -->
        <div class="input-wrapper" :class="{ 'is-focused': isFocused }" @click="focusInput">
            <!-- 放大镜图标 -->
            <img src="@/static/svgIcon/search.svg" class="search-icon-svg" alt="search" />

            <!-- 真实的输入框 -->
            <input ref="inputRef" class="real-input" type="text" v-model="searchQuery" @focus="isFocused = true"
                @blur="handleBlur" placeholder="Search products..." />
        </div>
        <div class="dropdown-list">
            <!-- 下拉列表 -->
            <div class="scroll-area">
                <div class="list-item" v-for="product in productList" :key="product.id"
                    :class="{ 'is-selected': isSelected(product) }" @click="toggleUser(product)">
                    <!-- 列表头像 -->
                    <div class="list-avatar">
                        <img v-if="product?.img" :src="product.img || '@/static/imgs/product.png'"
                            class="list-avatar-img" />
                        <div v-else class="letter-badge">
                            {{ product?.nameEn ? product?.nameEn.charAt(0).toUpperCase() : 'P' }}
                        </div>
                    </div>

                    <!-- 用户信息 -->
                    <div class="product-info">
                        <span class="full-name">{{ product.nameEn }} </span>
                    </div>

                    <!-- 右侧绿色对勾 (选中时显示) -->
                    <div class="check-icon" v-if="isSelected(product)"></div>
                </div>

                <!-- 空状态 -->
                <div class="empty-state" v-if="productList.length === 0">
                    No results found.
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { searchProduct } from "@/api/flow";
import { debounce } from '@/utils/throttle.js';
import Loading from '@/components/Loading.vue';

import { useStore } from 'vuex';
const store = useStore();
// 访问状态
const userQuesInfo = computed(() => store.state.userInfo.userQuesInfo);
const props = defineProps({
    absence: {
        type: Object,
        default: () => ({})
    },
    selectProduct: {
        type: Array,
        default: () => []
    },
});

const emits = defineEmits(['setselectProduct']);

const inputRef = ref(null);
const productList = ref([]);
// 还原截图默认状态：已选中 Olivia 和 Phoenix，输入框内有 Lana  
const searchQuery = ref('');
const isFocused = ref(false); // 截图呈现下拉展开状态  

// 手动聚焦输入框  
const focusInput = () => {
    isFocused.value = true;
    if (inputRef.value) {
        inputRef.value.focus();
    }
};

// 失去焦点时延迟隐藏，确保点击列表项事件能触发  
const handleBlur = () => {
    setTimeout(() => {
        isFocused.value = false;
    }, 200);
};

// 检查是否已选中  
const isSelected = (product) => {
    return props.selectProduct.some(u => {
        const uId = u.id || (u.mid ? u.mid + '' : '');
        const pId = product.id || (product.mid ? product.mid + '' : '');
        return uId === pId;
    });
};

// 切换选中状态  
const toggleUser = (product) => {
    if (isSelected(product)) {
        removeUser(product);
    } else {
        const newProducts = [...props.selectProduct, product]
        emits('setselectProduct', newProducts);
    }
};

// 移除已选用户  
const removeUser = (product) => {
    const pId = product.id || (product.mid ? product.mid + '' : '');
    const newProducts = props.selectProduct.filter(u => {
        const uId = u.id || (u.mid ? u.mid + '' : '');
        return uId !== pId;
    });
    emits('setselectProduct', newProducts);
};



const isLoading = ref(false);

const fetchProducts = async () => {
    isLoading.value = true;

    let ingredients = '';
    if (props.absence && props.absence.ingredient) {
        try {
            const ingArray = typeof props.absence.ingredient === 'string'
                ? JSON.parse(props.absence.ingredient)
                : props.absence.ingredient;
            ingredients = Array.isArray(ingArray) ? ingArray.join(',') : '';
        } catch (e) {
            console.error('Parse ingredient error:', e);
        }
    }

    try {
        const res = await searchProduct({
            productName: searchQuery.value,
            ingredient: ingredients,
            productType: props.absence?.productType
        });
        // 更新productList数据
        productList.value = res.map(item => ({
            ...item,
            id: item.mid + ''
        })) || [];
    } catch (e) {
        console.error('Fetch products error:', e);
    } finally {
        isLoading.value = false;
    }
};



// 使用防抖函数，延迟500毫秒执行
const debouncedFetchProducts = debounce(fetchProducts, 500);


watch(() => searchQuery.value, () => {
    debouncedFetchProducts();
}, { deep: true, immediate: true })
</script>

<style scoped lang="scss">
.multi-search-container {
    position: relative;
    width: 100%;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    margin-top: 12px;
}


/* 顶部 Label */
.label-row {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
}

.label-text {
    font-size: 14px; // converted from 28rpx (half of 28rpx)
    color: #333333;
}

/* 模拟输入框 (外部容器) */
.input-wrapper {
    display: flex;
    align-items: center;
    border: 1px solid #A0AC94; // converted from 2rpx
    /* 默认就是截图中的浅绿边框 */
    border-radius: 6px; // converted from 12rpx (half of 12rpx)
    padding: 4px 8px; // converted from 8rpx 16rpx (half of values)
    min-height: 40px; // converted from 80rpx (approximate half)
    box-sizing: border-box;
    flex-wrap: wrap;
    /* 允许标签折行 */
}

/* 放大镜图标 */
.search-icon-svg {
    width: 20px; // converted from 40rpx (half of 40rpx)
    height: 20px; // converted from 40rpx
    margin-right: 8px; // converted from 16rpx
    flex-shrink: 0;
}

/* 已选标签区域 */
.tags-area {
    display: flex;
    flex-wrap: wrap;
    gap: 6px; // converted from 12rpx (half of 12rpx)
    margin-right: 6px; // converted from 12rpx
    max-width: calc(100% - 30px); // converted from calc(100% - 60rpx)
}

.tag {
    display: flex;
    align-items: center;
    background-color: #FFFFFF;
    border: 1px solid #E4E4E4; // converted from 2rpx (approximate half)
    border-radius: 4px; // converted from 8rpx (half of 8rpx)
    padding: 2px 6px 2px 3px; // converted from 4rpx 12rpx 4rpx 6rpx
}

.tag-avatar {
    width: 18px; // converted from 35rpx (approximate half)
    height: 18px; // converted from 35rpx
    border-radius: 50%;
    margin-right: 4px; // converted from 8rpx
}

.tag-name {
    font-size: 13px; // converted from 26rpx (approximate half)
    color: #333333;
    margin-right: 6px; // converted from 12rpx
    max-width: 150px; // converted from 300rpx (half of 300rpx)
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

/* 纯 CSS 关闭 X */
.close-btn {
    position: relative;
    width: 8px; // converted from 16rpx (half of 16rpx)
    height: 8px; // converted from 16rpx
    cursor: pointer;

    &::before,
    &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        width: 100%;
        height: 1px; // converted from 2rpx (half of 2rpx)
        background-color: #999999;
    }

    &::before {
        transform: translateY(-50%) rotate(45deg);
    }

    &::after {
        transform: translateY(-50%) rotate(-45deg);
    }
}

/* 真实的隐藏式输入框 */
.real-input {
    flex: 1;
    min-width: 50px; // converted from 100rpx (half of 100rpx)
    /* 保证能输入文字 */
    height: 30px; // converted from 60rpx (half of 60rpx)
    font-size: 14px; // converted from 28rpx (half of 28rpx)
    color: #333333;
    background: transparent;
    border: none;
    outline: none;
}

/* 快捷键块 */
.shortcut-hint {
    font-size: 10px; // converted from 20rpx (half of 20rpx)
    color: #888888;
    border: 1px solid #E0E0E0; // converted from 2rpx (half of 2rpx)
    border-radius: 3px; // converted from 6rpx (half of 6rpx)
    padding: 1px 4px; // converted from 2rpx 8rpx (half of values)
    margin-left: auto;
    /* 推到最右侧 */
    background-color: #F9F9F9;
}

/* 下拉列表 */
.dropdown-list {
    width: 100%;
    min-height: 200px; // converted from 400rpx (half of 400rpx)
    // background-color: #FCFAF5;
    /* 截图背景底色偏暖 */
    // border: 1px solid #F0EBE1; // converted from 2rpx (half of 2rpx)
    border-radius: 6px; // converted from 12rpx (half of 12rpx)
    // box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); // converted from 0 8rpx 24rpx (half of values)
    z-index: 100;
    overflow: hidden;
}

.scroll-area {
    max-height: 250px; // converted from 500rpx (half of 500rpx)
    overflow-y: auto;
    padding: 6px; // converted from 12rpx (half of 12rpx)
    box-sizing: border-box;

    /* Webkit 滚动条定制 */
    &::-webkit-scrollbar {
        width: 4px; // converted from 8rpx (half of 8rpx)
    }

    &::-webkit-scrollbar-track {
        background: transparent;
    }

    &::-webkit-scrollbar-thumb {
        background: #D6D6D6;
        border-radius: 4px; // converted from 8rpx (half of 8rpx)
    }
}

.list-avatar-img {
    width: 35px; // converted from 70rpx (half of 70rpx)
    height: 35px; // converted from 70rpx
    object-fit: cover;
}

/* 列表项 */
.list-item {
    display: flex;
    align-items: center;
    padding: 8px 10px; // converted from 16rpx 20rpx (half of values)
    border-radius: 6px; // converted from 12rpx (half of 12rpx)
    margin-bottom: 2px; // converted from 4rpx (half of 4rpx)
    transition: background-color 0.2s;
    height: 60px; // converted from 120rpx (half of 120rpx)
    cursor: pointer;

    /* 选中状态：浅米灰色背景 */
    &.is-selected {
        background-color: #F3EFE9;
    }
}

.list-avatar {
    border-radius: 5px; // converted from 10rpx (half of 10rpx)
    margin-right: 12px; // converted from 24rpx
    flex-shrink: 0;
}

.product-info {
    flex: 1;
    display: flex;
    align-items: baseline;
}

.full-name {
    font-size: 14px; // converted from 28rpx (half of 28rpx)
    color: #333333;
    margin-right: 6px; // converted from 12rpx
}

.handle {
    font-size: 13px; // converted from 26rpx (approximate half)
    color: #888888;
}

/* 纯 CSS 绿色对勾 */
.check-icon {
    width: 6px; // converted from 12rpx (half of 12rpx)
    height: 12px; // converted from 24rpx (half of 24rpx)
    border: solid #A0AC94;
    border-width: 0 2px 2px 0; // converted from 0 4rpx 4rpx 0 (half of values)
    transform: rotate(45deg);
    margin-right: 6px; // converted from 12rpx
    margin-bottom: 4px; // converted from 8rpx
}

.empty-state {
    padding: 20px; // converted from 40rpx (half of 40rpx)
    text-align: center;
    font-size: 13px; // converted from 26rpx (approximate half)
    color: #999999;
}
</style>