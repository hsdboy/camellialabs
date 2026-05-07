<template>
  <div class="retailer-card">
    <span class="brand serif">
      <template v-if="retailer.logo && retailer.logo !== '/static/svgIcon/cart.svg'">
        <img :src="retailer.logo" :style="{ width: retailer.w + 'px', height: retailer.h + 'px' }" class="logo-img" />
      </template>
      <template v-else>
        {{ retailer.brand }}
      </template>
    </span>

    <div class="badges">
      <div class="badge">
        <img src='@/static/svgIcon/money.svg' class="icon-img" />
        {{ retailer.price }}
      </div>
      <div class="badge">
        <img src='@/static/svgIcon/truck.svg' class="icon-img" />
        {{ retailer.shipping }}
      </div>
    </div>

    <div class="buy-btn" @click="emit('buy')">
      {{ retailer.action }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  retailer: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['buy'])  
</script>

<style lang="scss" scoped>
.retailer-card {
  background: #f4e7d1;
  border: 1px solid #e7d8bf; // converted from 1rpx
  border-radius: 12px;
  padding: 9px 9px 8px; // converted from 18rpx 18rpx 16rpx (approximate conversion)
  margin-bottom: 8px; // converted from 16rpx
}

.brand {
  display: block;
  text-align: center;
  font-size: 19px; // converted from 38rpx
  color: #3F312B;
  margin-bottom: 5px; // converted from 10rpx
  letter-spacing: 0.6px; // converted from 1.2rpx
  text-transform: uppercase;
}

.badges {
  display: flex;
  justify-content: center;
  gap: 5px; // converted from 10rpx
  margin-bottom: 7px; // converted from 14rpx
  flex-wrap: wrap;
}

.badge {
  height: 20px; // converted from 40rpx
  display: flex;
  align-items: center;
  gap: 3px; // converted from 5rpx
  font-size: 12px;
  color: #9b8777;
  padding: 0 5px; // converted from 0 10rpx
  border-radius: 5px;
  background: #fffdf8;
  border: 1px solid #e7d8bf; // converted from 1rpx
}

.buy-btn {
  height: 28px; // converted from 56rpx
  border-radius: 999px;
  border: 1px solid #3F312B; // converted from 1rpx
  background: #fffdf8;
  display: flex;
  align-items: center;
  justify-content: center; 
  color: #3F312B;
  font-size: 14px;
}

.logo-img {
  vertical-align: middle;
}

.icon-img {
  width: 15px; // converted from 30rpx (approximate conversion)
  height: 15px;
  vertical-align: middle;
}
</style>