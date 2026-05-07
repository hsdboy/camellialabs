<template>
    <div class="scene-container">
        <div v-for="petal in petals" :key="petal.id" class="falling-wrapper" :style="petal.style"
            @animationend="onLanded(petal)">
            <div :class="['sway-wrapper', { 'is-falling': !petal.isLanded, 'fade-out': petal.isFadingOut }]">
                <div class="petal-box">
                    <div class="petal"></div>
                </div>
            </div>
        </div>

        <div class="ground"></div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const petals = ref([])
let timer = null

const createPetal = () => {
    const id = Date.now() + Math.random()

    const startX = Math.random() * 90 + 5
    const endX = startX + (Math.random() * 30 - 15)
    const endY = Math.random() * 8 + 88

    const fallDuration = Math.random() * 4 + 7
    const swayDuration = Math.random() * 1.5 + 2

    const rotDir = Math.random() > 0.5 ? 1 : -1
    const finalRot = Math.random() * 180 - 90

    petals.value.push({
        id,
        isLanded: false,
        isFadingOut: false,
        style: {
            '--start-x': `${startX}%`,
            '--end-x': `${endX}%`,
            '--end-y': `${endY}%`,
            '--fall-duration': `${fallDuration}s`,
            '--sway-duration': `${swayDuration}s`,
            '--rot-dir': rotDir,
            '--final-rot': `${finalRot}deg`
        }
    })

    if (petals.value.length > 40) {
        petals.value[0].isFadingOut = true;
        
        setTimeout(() => {
            const index = petals.value.findIndex(p => p.id === petals.value[0].id);
            if (index !== -1) {
                petals.value.splice(index, 1);
            }
        }, 500);
    }
}

const onLanded = (petal) => {
    petal.isLanded = true
}

onMounted(() => {
    createPetal()
    timer = setInterval(() => {
        createPetal()
    }, 3000)
})

onUnmounted(() => {
    if (timer) clearInterval(timer)
})  
</script>

<style lang="scss" scoped>
.scene-container {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    z-index: 2;
}

.ground {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.05), transparent);
    pointer-events: none;
}

.falling-wrapper {
    position: absolute;
    top: -10%;
    left: 0;
    animation: falling var(--fall-duration) cubic-bezier(1, 0.6, 0.6, 1) forwards;
    will-change: transform;
}

.sway-wrapper {
    &.is-falling {
        animation: swaying var(--sway-duration) ease-in-out infinite alternate;
    }
    
    &.fade-out {
        animation: fade-out 0.5s ease-out forwards;
    }
}

@keyframes falling {
    0% {
        top: 125px;
        left: 50%;
        transform: translate3d(var(--start-x), 0, 0) rotate(0deg);
    }

    100% {
        top: var(--end-y);
        left: var(--end-x);
        transform: rotate(var(--final-rot));
    }
}

@keyframes swaying {
    0% {
        transform: translateX(-25px) rotate(calc(-25deg * var(--rot-dir)));
    }

    100% {
        transform: translateX(25px) rotate(calc(25deg * var(--rot-dir)));
    }
}

@keyframes fade-out {
    0% {
        opacity: 1;
        transform: scale(1);
    }

    100% {
        opacity: 0;
        transform: scale(0.8);
    }
}

.petal-box {
    width: 24px;
    height: 36px;
    transform-origin: center bottom;

    .petal {
        width: 100%;
        height: 100%;
        background-color: transparent;
        background-image: linear-gradient(180deg, #FA86B0 0%, #ffebee 100%);
        $svg-mask: "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40'%3E%3Cpath d='M15,38 C5,30 -2,15 8,5 C13,0 22,3 26,8 C31,16 25,30 15,38 Z' fill='white'/%3E%3C/svg%3E";
        -webkit-mask-image: url($svg-mask);
        mask-image: url($svg-mask);
        mask-size: contain;
        mask-repeat: no-repeat;
        mask-position: bottom center;
        -webkit-mask-size: contain;
        -webkit-mask-repeat: no-repeat;
        -webkit-mask-position: bottom center;

        transform-origin: center bottom;
    }
}
</style>
