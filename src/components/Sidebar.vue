<template>
  <aside class="sidebar">
    <div class="sidebar__logo">
      <img src="/assets/logo-dark.png" alt="Camellia Labs" />
    </div>
    <nav class="sidebar__nav">
      <button v-for="item in navItems" :key="item.id" :class="['sidebar__nav-item', { active: activeNav === item.id }]"
        @click="$emit('navigate', item.id)">
        <img :src="`/assets/icons/${item.icon}`" :alt="item.label" class="sidebar__nav-icon" />
        <span>{{ item.label }}</span>
      </button>
    </nav>
    <div class="sidebar__user">
      <button class="sidebar__user-btn" @click="$emit('navigate', 'account')">
        <div class="sidebar__avatar">{{ userInfo.userName.slice(0, 1) }}</div>
        <div class="sidebar__user-info">
          <div class="sidebar__user-name">{{ userInfo.userName }}</div>
          <div class="sidebar__user-label">My Account</div>
        </div>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';
const store = useStore();

const userInfo = computed(() => store.state.userInfo.userInfo);
defineProps({
  activeNav: { type: String, default: '' }
})
defineEmits(['navigate'])

const navItems = [
  { id: 'home', label: 'Home', icon: 'flower.svg' },
  { id: 'protocol', label: 'Protocol', icon: 'calendar.svg' },
  { id: 'products', label: 'Products', icon: 'pump.svg' },
  { id: 'myskin', label: 'My Skin', icon: 'userAdd.svg' },
]
</script>

<style lang="scss" scoped>
.sidebar {
  width: 228px;
  flex-shrink: 0;
  height: 100vh;
  background: #F7F3EE;
  border-right: 1px solid #E8E1D5;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;

  &__logo {
    padding: 10px 24px 0;

    img {
      width: 100%;
    }
  }

  &__nav {
    flex: 1;
    padding: 0 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: transparent;
    border: 1px solid transparent;
    color: #7A7066;
    font-family: 'Nunito', sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    transition: background 150ms ease;

    &:hover:not(.active) {
      background: rgba(232, 225, 213, 0.27);
    }

    &.active {
      background: #FBF0E0;
      border-color: #E8E1D5;
      color: #2F2918;
      font-weight: 700;
    }
  }

  &__nav-icon {
    width: 20px;
    height: 20px;
    opacity: 0.5;

    .active & {
      opacity: 1;
    }
  }

  &__user {
    padding: 16px 24px 28px;
    border-top: 1px solid #E8E1D5;
  }

  &__user-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    background: none;
    border: none;
    cursor: pointer;
    width: 100%;
    padding: 6px 8px;
    border-radius: 10px;
    transition: background 150ms;

    &:hover {
      background: rgba(232, 225, 213, 0.33);
    }
  }

  &__avatar {
    width: 34px;
    height: 34px;
    border-radius: 9999px;
    background: #D4B48A;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Fraunces', serif;
    font-size: 14px;
    font-weight: 600;
    color: #2F2918;
    flex-shrink: 0;
    text-transform: uppercase;
  }

  &__user-info {
    text-align: left;
  }

  &__user-name {
    font-size: 13px;
    font-weight: 700;
    color: #2F2918;
  }

  &__user-label {
    font-size: 11px;
    color: #B8AFA2;
  }
}
</style>
