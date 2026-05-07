<template>
  <AppShell activeNav="products" @navigate="handleNavigate">
    <div class="products">
      <header class="products__header">
        <div>
          <h1 class="products__title">You have <em>{{ routineProducts.length }} products</em> in your routine.</h1>
          <p class="products__desc">Add a Vitamin C Serum to protect against UV damage and brighten over time.</p>
        </div>
        <button class="products__add" @click="showAddModal = true">+ Add products</button>
      </header>

      <div class="products__grid">
        <div class="products__main">
          <Eyebrow text="Products in your current routine" />
          <div class="products__list">
            <Card v-for="p in routineProducts" :key="p.productId" class="products__card">
              <div class="products__card-inner">
                <div class="products__card-icon">🧴</div>
                <div class="products__card-info">
                  <div class="products__card-header">
                    <span class="products__card-name">{{ p.productName }}</span>
                    <span class="products__card-close" @click="handleUpdateStatus(p.id, 2)">×</span>
                  </div>
                  <div class="products__card-tags">
                    <Badge v-for="t in (p.tags?.split(',') || [])" :key="t" variant="default" :label="t" />
                  </div>
                  <div class="products__card-actions">
                    <button class="products__card-btn" @click="handleSwap(p)">Swap</button>
                    <button class="products__card-btn" @click="showRetailers(p)">Refill</button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
          <div v-if="conflictStatus.conflictCount === 0" class="products__check">
            <span>✓</span>
            <span>No conflicts detected in your ingredient stack. This routine can be used as designed.</span>
          </div>
          <div v-else class="products__warning">
            <span>⚠</span>
            <span>{{ conflictStatus.conflictCount }} conflicts detected. Please review your routine.</span>
          </div>
        </div>

        <div class="products__sidebar">
          <Eyebrow text="Other products you own" />
          <div class="products__other">
            <Card v-for="p in otherProducts" :key="p.productId" class="products__other-card">
              <div class="products__other-header">
                <div>
                  <div class="products__other-name">{{ p.productName }}</div>
                  <div class="products__card-tags">
                    <Badge v-for="t in (p.tags?.split(',') || [])" :key="t" variant="default" :label="t" />
                  </div>
                </div>
                <div class="products__other-icon">💧</div>
              </div>
              <div class="products__other-actions">
                <button class="products__card-btn products__card-btn--linen" @click="handleUpdateStatus(p.id, 1)">Add to
                  routine</button>
                <button class="products__card-btn" @click="handleDeleteSkincare(p.id)">Remove from library</button>
              </div>
            </Card>
          </div>

          <Eyebrow text="Recommended for your routine" style="margin-top: 24px" />
          <div class="products__recommended">
            <Card v-for="p in recommendedProducts" :key="p.productId" class="products__other-card">
              <div class="products__other-header">
                <div>
                  <div class="products__other-name">{{ p.productName }}</div>
                  <div class="products__card-tags">
                    <Badge v-for="t in (p.tags?.split(',') || [])" :key="t" variant="default" :label="t" />
                  </div>
                </div>
                <div class="products__other-icon">🧪</div>
              </div>
              <div class="products__other-actions">
                <button class="products__card-btn" @click="showRetailers(p)">Browse retailers</button>
                <button class="products__card-btn products__card-btn--linen" @click="handleUpdateStatus(p.id, 1)">I have
                  this
                  product</button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Loading v-if="loading" />
      <ModalCom :visible="showAddModal" title="Add Product" @close="showAddModal = false">
        <AddProductModal :initialProducts="modalInitialProducts" @confirm="handleAddConfirm"
          @camera="handleCameraAction" />
      </ModalCom>



      <ProductPopup :visible="showPopup" @close="showPopup = false" :title="swappingProductTitle"
        :ownProducts="swapOwnProducts" :recommendedProducts="swapRecommendedProducts" @swap="confirmSwap"
        @remove="handlePopupRemove" @browse="showRetailers" />

      <BuyProductModal :visible="showSerumModal" @close="showSerumModal = false" :title="retailerProductTitle"
        :retailers="retailerList" />
    </div>
  </AppShell>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import Card from '@/components/Card.vue'
import Badge from '@/components/Badge.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import Loading from '@/components/Loading.vue'
import ModalCom from '@/components/ModalCom.vue'
import ProductPopup from './components/productPopup.vue'
import BuyProductModal from './components/buyProduct.vue'
import AddProductModal from './components/AddProductModal.vue'
import {
  getMySkincare, updateMySkincare, getReplacementProducts, alternativeProducts, deleteMySkincare,
  addToMySkincare, getProductPrice
} from '@/api/flow';
const router = useRouter()

const loading = ref(false)
const showAddModal = ref(false)
const searchQuery = ref('')
const searchResults = ref([])
const showSerumModal = ref(false);

const routineProducts = ref([])
const otherProducts = ref([])
const recommendedProducts = ref([])
const conflictStatus = ref({ conflictCount: 0 })


const showPopup = ref(false);

const swapOwnProducts = ref([]);
const swapRecommendedProducts = ref([]);
const swappingProductTitle = ref('');
const swappingOldProductId = ref('');
const retailerList = ref([]);
const retailerProductTitle = ref('');


// 产品列表的初始数据，主要用于在替换弹窗中展示当前产品信息
const modalInitialProducts = computed(() => {
  return [...routineProducts.value].map(item => {
    return {
      id: item.productId || item.id,
      mid: item.productId || item.id,
      nameEn: item.title,
      img: item.image,
      lastCategoryNameEn: item.tags && item.tags.length > 0 ? item.tags[0].text : 'Routine Product'
    };
  });
});


const fetchMySkincare = async () => {
  loading.value = true;
  try {
    const res = await getMySkincare({});
    const rawList = Array.isArray(res) ? res : (res.data || []);

    // 区域 1: status = 1
    routineProducts.value = rawList
      .filter(item => String(item.status) === '1')

    // 区域 2: status = 2
    otherProducts.value = rawList
      .filter(item => String(item.status) === '2')

    // 区域 3: status = 3
    recommendedProducts.value = rawList
      .filter(item => String(item.status) === '3')

  } catch (error) {
    console.error('Failed to get skincare data:', error);
  } finally {
    loading.value = false;
  }
}


const handleUpdateStatus = async (id, status) => {
  try {
    await updateMySkincare({ id, status });
    await fetchMySkincare()
  } catch (error) {
    console.error('Failed to update status:', error);
  }
}


const handleSwap = async (item) => {
  swappingProductTitle.value = item.title;
  swappingOldProductId.value = item.productId;
  const res = await getReplacementProducts({
    "productId": item.productId
  })
  swapOwnProducts.value = res.ReplacementOfMine || [];
  swapRecommendedProducts.value = res.ReplacementOfLib || [];
  showPopup.value = true;
}

const confirmSwap = async (newId) => {
  try {
    const res = await alternativeProducts({
      oldId: swappingOldProductId.value,
      newId: newId
    })
    showPopup.value = false;
    await fetchMySkincare() // 刷新列表
  } catch (error) {
    console.error('Failed to swap product:', error);
  }
}

const handlePopupRemove = async (id) => {
  await handleDeleteSkincare(id);
  showPopup.value = false;
}

const handleDeleteSkincare = async (id) => {
  console.log('deleteMySkincare', id);
  try {
    await deleteMySkincare({ skincareDetailId: id });
    await fetchMySkincare();
  } catch (error) {
    console.error('Failed to remove product:', error);
  }
}

const showRetailers = async (item) => {
  const title = item.title || item.productName || item.nameEn || item.name || 'Unknown Product';
  const productId = item.productId || item.mid;

  if (!productId) {
    return;
  }

  retailerProductTitle.value = title;
  try {
    const res = await getProductPrice({
      productId: productId
    });
    // 假设返回的数据结构包含购买链接列表，这里根据实际接口调整映射
    // 如果接口直接返回列表：
    const rawRetailers = Array.isArray(res) ? res : (res.data || []);
    retailerList.value = rawRetailers.map(r => ({
      brand: r.name || r.siteName,
      logo: r.logo || r.siteLogo || '/static/svgIcon/cart.svg',
      price: r.price || 'N/A',
      shipping: r.shipping || 'Free Shipping',
      url: r.url || r.link,
      action: 'Buy now'
    }));
    showSerumModal.value = true;
  } catch (error) {
    console.error('Failed to get product price:', error);
  }
}

const handleAddConfirm = async (selectedProducts, showVisible) => {
  if (!selectedProducts || selectedProducts.length === 0) {
    showAddModal.value = false;
    return;
  }

  const mids = selectedProducts.map(item => item.mid);

  // 获取原本 status 为 1 的产品 id
  const existingRoutineIds = routineProducts.value
    .map(item => item.productId || item.mid)
    .filter(id => id);

  // 合并传参并去重
  const finalIds = [...new Set([...existingRoutineIds, ...mids])];

  try {
    await addToMySkincare({
      cosmeticIds: finalIds
    });
    showAddModal.value = showVisible;
    await fetchMySkincare();// 刷新列表
  } catch (error) {
    console.error('Failed to add products:', error);
  }
}


const handleNavigate = (page) => {
  router.push('/' + page)
}

onMounted(() => {
  fetchMySkincare()
})
</script>

<style lang="scss" scoped>
.products {
  padding: 40px 48px;
  position: relative;

  &__sidebar {
    position: sticky;
    top: 40px;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 32px;
  }

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 36px;
    font-weight: 700;
    color: #2F2918;
    letter-spacing: -0.02em;
    margin-bottom: 6px;

    em {
      color: #7F4D39;
    }
  }

  &__desc {
    font-size: 14px;
    color: #7A7066;
    max-width: 440px;
  }

  &__add {
    padding: 8px 18px;
    border-radius: 9999px;
    background: #FBF0E0;
    border: 1px solid #E8E1D5;
    color: #2F2918;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    align-items: start;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 14px 0;
  }

  &__card {
    padding: 16px 20px;
  }

  &__card-inner {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }

  &__card-icon {
    width: 52px;
    height: 52px;
    border-radius: 10px;
    background: #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__card-info {
    flex: 1;
  }

  &__card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 6px;
  }

  &__card-name {
    font-size: 14px;
    font-weight: 700;
    color: #2F2918;
  }

  &__card-close {
    color: #B8AFA2;
    cursor: pointer;
    font-size: 16px;
  }

  &__card-tags {
    display: flex;
    gap: 6px;
    margin-bottom: 12px;
    flex-wrap: wrap;
  }

  &__card-actions {
    display: flex;
    gap: 8px;
  }

  &__card-btn {
    padding: 8px 18px;
    border-radius: 9999px;
    background: transparent;
    border: 1.5px solid #E8E1D5;
    color: #2F2918;
    font-size: 13px;
    cursor: pointer;
    transition: all 150ms;

    &:hover {
      background: #E8E1D5;
    }

    &--linen {
      background: #FBF0E0;
      border-color: #E8E1D5;
    }
  }

  &__check,
  &__warning {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 14px 18px;
    border-radius: 10px;
    font-size: 13px;
    color: #2F2918;
  }

  &__check {
    background: #D8E8CC;

    >span:first-child {
      color: #5A7A3A;
      font-size: 16px;
    }
  }

  &__warning {
    background: #F5E4B8;

    >span:first-child {
      color: #C28A1A;
      font-size: 16px;
    }
  }

  &__other {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 14px;
  }

  &__other-card {
    padding: 14px 18px;
  }

  &__other-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }

  &__other-name {
    font-size: 14px;
    font-weight: 600;
    color: #2F2918;
    margin-bottom: 4px;
  }

  &__other-icon {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    background: #E8E1D5;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: 12px;
  }

  &__other-actions {
    display: flex;
    gap: 8px;
  }

  &__recommended {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 14px;
  }


  &__search {
    width: 100%;
    padding: 12px 16px;
    border: 1.5px solid #E8E1D5;
    border-radius: 10px;
    font-size: 14px;
    color: #2F2918;
    outline: none;

    &:focus {
      border-color: #AFBBA7;
    }
  }

  &__search-results {
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__search-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #F7F3EE;
    border-radius: 10px;
    cursor: pointer;

    &:hover {
      background: #E8E1D5;
    }
  }
}
</style>
