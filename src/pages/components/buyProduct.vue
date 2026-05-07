<template>
    <ModalCom :title="`Where to refill ${title}`" :visible="visible" @close="emit('close')">

        <div class="retailers">
            <RetailerCard v-for="r in retailers" :key="r.brand" :retailer="r" @buy="handleBuy(r)" />
        </div>

        <div class="separate-note">I bought this at a separate retailer</div>
    </ModalCom>
</template>
<script setup>
import ModalCom from '@/components/ModalCom.vue'
import RetailerCard from './RetailerCard.vue'

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: ''
    },
    retailers: {
        type: Array,
        default: () => []
    }
})

const emit = defineEmits(['close'])
const handleBuy = (retailer) => {
    let url = retailer.url;
    if (url) {
        const searchKey = props.title;
        const encodedKey = encodeURIComponent(searchKey);

        // 自动转换搜索链接逻辑
        const searchConfigs = [
            { domain: 'amazon.com', searchUrl: 'https://www.amazon.com/s?k=' },
            { domain: 'sephora.com', searchUrl: 'https://www.sephora.com/search?keyword=' },
            { domain: 'ulta.com', searchUrl: 'https://www.ulta.com/search?search=' }
        ];

        for (const config of searchConfigs) {
            if (url.includes(config.domain)) {
                // 检查是否为首页或空路径
                const normalizedUrl = url.endsWith('/') ? url : url + '/';
                const homePage = `https://www.${config.domain}/`;
                const homePageShort = `https://${config.domain}/`;
                const homePageHttp = `http://www.${config.domain}/`;
                const homePageShortHttp = `http://${config.domain}/`;

                if (normalizedUrl === homePage || normalizedUrl === homePageShort || normalizedUrl === homePageHttp || normalizedUrl === homePageShortHttp) {
                    url = config.searchUrl + encodedKey;
                    break;
                }
            }
        }

        // 替换原来的条件编译，使用浏览器原生API
        if (typeof window !== 'undefined' && window.open) {
            window.open(url, '_blank');
        } else {
            // 如果无法打开新窗口，则复制链接到剪贴板
            if (navigator.clipboard) {
                navigator.clipboard.writeText(url)
                    .then(() => {
                        alert('Link copied to clipboard');
                    })
                    .catch(err => {
                        console.error('Failed to copy link: ', err);
                        alert('Link copied to clipboard');
                    });
            } else {
                // 降级方案：提示用户复制链接
                prompt('Copy this link:', url);
            }
        }
    } else {
        alert(`Redirecting to ${retailer.brand}`);
    }
}  
</script>
<style lang="scss" scoped>
.modal-title {
    font-size: var(--font-size-xl);
    line-height: 1.08;
    color: var(--brown);
    margin-right: 15px; // converted from 30rpx
    margin-bottom: 12px; // converted from 12rpx
}

.modal-subtitle {
    display: block;
    font-size: 12px; // converted from 24rpx
    line-height: 1.45;
    color: #8c7a6b;
    margin-bottom: 18px; // converted from 18rpx
}

.separate-note {
    text-align: center;
    margin-top: 6px; // converted from 12rpx
    font-size: 11px; // converted from 22rpx
    color: #8c8a7d;
}

.retailers {
    margin-top: 4px; // converted from 8rpx
}
</style>