<template>
  <div v-if="show" class="camellia-loading-wrapper" :class="{ 'is-fullscreen': fullscreen, 'is-parent': !fullscreen }"
    :style="overlayStyle" @touchmove.stop.prevent="() => { }">
    <div class="loading-content" :style="{ color: textColor }">

      <!-- 重瓣山茶花：交错旋转与呼吸绽放 -->
      <div class="camellia-core">

        <!-- 外层花瓣环 (顺时针旋转) -->
        <div class="camellia-layer layer-outer">
          <div class="petal-box" v-for="i in 6" :key="'outer-' + i">
            <div class="petal"></div>
          </div>
        </div>

        <!-- 内层花瓣环 (逆时针旋转，缩放较小，交错排列) -->
        <div class="camellia-layer layer-inner">
          <div class="petal-box" v-for="i in 6" :key="'inner-' + i">
            <div class="petal"></div>
          </div>
        </div>
        <!-- 内层花瓣环2 (逆时针旋转，缩放较小，交错排列) -->
        <div class="camellia-layer layer-inner layer-inner2">
          <div class="petal-box" v-for="i in 6" :key="'inner2-' + i">
            <div class="petal"></div>
          </div>
        </div>
      </div>
      <!-- 加载文字 -->
      <span class="loading-text" v-if="text">{{ text }}
        <span class="loading-point">.</span>
        <span class="loading-point">.</span>
        <span class="loading-point">.</span>
      </span>
    </div>
    <FlowerDown style="height: 100%;" v-if="showFlawerDown" />
  </div>
</template>

<script setup>
import { computed, watch, ref } from 'vue'
import FlowerDown from './flowerDown.vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  fullscreen: { type: Boolean, default: false },
  text: { type: String, default: 'Camellia Labs' },
  bgColor: { type: String, default: '#ffffff' },
  opacity: { type: Number, default: 0.8 }, // 默认毛玻璃稍微不透明一点更显高级  
  textColor: { type: String, default: '#D85C7B' },
  blur: { type: String, default: '12px' }
})

const showFlawerDown = ref(false)
watch(() => props.show, () => {
  if (props.show) {
    setTimeout(() => {
      showFlawerDown.value = true
    }, 10000)
  } else {
    showFlawerDown.value = false
  }
}, { immediate: true })

const hexToRgba = (hex, opacity) => {
  if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
    let c = hex.substring(1).split('')
    if (c.length === 3) c = [c[0], c[0], c[1], c[1], c[2], c[2]]
    c = '0x' + c.join('')
    return opacity == 0 ? 'transparent' : `rgba(${[(c >> 16) & 255, (c >> 8) & 255, c & 255].join(',')}, ${opacity})`
  }
  return hex
}

const overlayStyle = computed(() => {
  return {
    backgroundColor: hexToRgba(props.bgColor, props.opacity),
    backdropFilter: `blur(${props.blur})`,
    '-webkit-backdrop-filter': `blur(${props.blur})`
  }
})  
</script>

<style lang="scss" scoped>
.camellia-loading-wrapper {
  display: flex;
  justify-content: center;
  transition: opacity 0.3s ease;

  &.is-fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100vw;
    height: 100vh;
    z-index: 9999;
  }

  &.is-parent {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    z-index: 100;
  }
}

.loading-content {
  margin-top: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;

  .camellia-core {
    position: relative;
    width: 70px;
    height: 70px;
  }

  .camellia-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;

    .petal-box {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 24px;
      height: 36px;
      margin-left: -12px;
      margin-top: -36px;
      transform-origin: center bottom;

      .petal {
        width: 100%;
        height: 100%;

        mask-size: contain;
        mask-repeat: no-repeat;
        mask-position: bottom center;
        -webkit-mask-size: contain;
        -webkit-mask-repeat: no-repeat;
        -webkit-mask-position: bottom center;
        transform-origin: center bottom;
        opacity: 0;
        transform: scale(0);
      }
    }

    &.layer-inner {
      z-index: 3;
      animation: spin-counter-clockwise 6s linear infinite;

      .petal-box {
        .petal {
          background-color: transparent;
          background-image: linear-gradient(180deg, #fd8412 0%, #ffbb7b 100%);
          $svg-mask: "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40'%3E%3Cpath d='M15,38 C5,30 -2,15 8,5 C13,0 22,3 26,8 C31,16 25,30 15,38 Z'  fill='' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";
          mask-image: url($svg-mask);
          -webkit-mask-image: url($svg-mask);
          animation: real-bloom 3s infinite cubic-bezier(0.4, 0, 0.2, 1);
        }
      }
    }

    &.layer-inner2 {
      z-index: 2;
      animation: spin-counter-clockwise2 6s linear infinite;

      .petal-box {
        .petal {
          background-color: transparent;
          background-image: linear-gradient(180deg, #fd5e79 0%, #ffd7de 100%);
          $svg-mask: "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40'%3E%3Cpath d='M15,38 C5,30 -2,15 8,5 C13,0 22,3 26,8 C31,16 25,30 15,38 Z' fill='' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";
          mask-image: url($svg-mask);
          -webkit-mask-image: url($svg-mask);
          animation: real-bloom 3s infinite cubic-bezier(0.4, 0, 0.2, 1);
        }
      }
    }

    &.layer-outer {
      z-index: 1;
      animation: spin-clockwise 12s linear infinite;

      .petal-box {
        .petal {
          background-color: transparent;
          background-image: linear-gradient(180deg, #FA86B0 0%, #ffc6db 100%);
          $svg-mask: "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40'%3E%3Cpath d='M15,38 C5,30 -2,15 8,5 C13,0 22,3 26,8 C31,16 25,30 15,38 Z' fill='' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

          mask-image: url($svg-mask);
          -webkit-mask-image: url($svg-mask);
          animation: real-bloom 3s infinite cubic-bezier(0.4, 0, 0.2, 1);
        }
      }
    }

    @for $i from 1 through 6 {
      .petal-box:nth-child(#{$i}) {
        transform: rotate(#{($i - 1) * 60}deg);

        .petal {
          animation-delay: #{($i - 1) * 0.15}s;
        }
      }
    }
  }

  .loading-text {
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 4px;
    text-transform: uppercase;
    font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', sans-serif;
    animation: text-breathe 2.4s infinite ease-in-out;
  }

  .loading-point {
    display: inline-block;
    animation: point-bounce 1.4s infinite ease-in-out;

    @for $i from 1 through 3 {
      &:nth-child(#{$i + 1}) {
        animation-delay: #{$i * 0.2}s;
      }
    }
  }
}

@keyframes text-breathe {
  0%,
  100% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
}

@keyframes point-bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-7px);
  }
}

@keyframes spin-clockwise {
  0% { transform: rotate(0deg); }
  50% { transform: rotate(180deg); }
  100% { transform: rotate(360deg); }
}

@keyframes spin-counter-clockwise {
  0% { transform: scale(0.3) rotate(0); }
  50% { transform: scale(0.3) rotate(180deg); }
  100% { transform: scale(0.3) rotate(360deg); }
}

@keyframes spin-counter-clockwise2 {
  0% { transform: scale(0.6) rotate(0); }
  50% { transform: scale(0.6) rotate(180deg); }
  100% { transform: scale(0.6) rotate(360deg); }
}

@keyframes real-bloom {
  0% {
    opacity: 0;
    transform: scale(0.8) rotate(-10deg);
  }
  30% {
    opacity: 1;
    transform: scale(1.2) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.2) rotate(0deg);
  }
  80% {
    opacity: 0.8;
    transform: scale(1) rotate(0deg);
  }
  100% {
    opacity: 0.3;
    transform: scale(0.7) rotate(5deg);
  }
}
</style>
