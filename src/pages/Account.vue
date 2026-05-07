<template>
  <AppShell activeNav="account" @navigate="handleNavigate">
    <div class="account">
      <h1 class="account__title">Account</h1>

      <div class="account__grid">
        <Card class="account__section">
          <Eyebrow text="Personal information" />
          <div class="account__field">
            <label>Name</label>
            <input type="text" v-model="userName" />
          </div>
          <div class="account__field">
            <label>Email</label>
            <input type="email" v-model="userEmail" />
          </div>
        </Card>

        <Card class="account__section">
          <Eyebrow text="Skincare goals" />
          <p class="account__goals-list">{{goals.map(item => item.name).join(',')}}</p>
          <button class="account__btn" @click="showGoalModal = true">Edit goals</button>
        </Card>

        <Card class="account__section">
          <Eyebrow text="Current protocol" />
          <p class="account__protocol">{{ userProtocol }}</p>
        </Card>

        <Card class="account__section">
          <Eyebrow text="Connected accounts" />
          <div class="account__social">
            <div class="account__social-item">
              <span>Google</span>
              <span class="account__social-status connected">Connected</span>
            </div>
          </div>
        </Card>

        <button class="account__logout" @click="handleLogout">Log out</button>
      </div>
    </div>
    <UpdateGoalsModal :visible="showGoalModal" @close="showGoalModal = false" @update="handleUpdateGoals" />
  </AppShell>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getUserGoalsInfo } from '@/api/routine.js'
import UpdateGoalsModal from './components/UpdateGoalsModal.vue';
import { useStore } from 'vuex'
import AppShell from '@/components/AppShell.vue'
import Card from '@/components/Card.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import { logout } from '@/api/index.js'

const router = useRouter()
const store = useStore()
const showGoalModal = ref(false)

const userInfo = computed(() => store.state.userInfo.userInfo)
const userQuesInfo = computed(() => store.state.userInfo.userQuesInfo)

const userName = computed(() => userInfo.value.userName || 'User')
const userEmail = computed(() => userInfo.value.email || '')
const userProtocol = computed(() => userInfo.value.planName || 'Not assigned')
const goals = ref([])
const handleNavigate = (page) => router.push('/' + page)

const handleLogout = async () => {
  try {
    await logout()
  } catch (e) {
    console.error('Logout error:', e)
  }
  store.commit('userInfo/clearUserInfo')
  router.push('/login')
}


const handleUpdateGoals = async (selectedIds) => {
  store.commit('userInfo/updateUserQuesInfo', { skinGoals: selectedIds })
  fetchUserGoalsInfo()
}

const fetchUserGoalsInfo = async () => {
  try {
    const res = await getUserGoalsInfo({})
    goals.value = res
  } catch (e) {
    console.error('Failed to fetch user goals:', e)
  } finally {
  }
}

onMounted(() => {
  fetchUserGoalsInfo()
})

</script>

<style lang="scss" scoped>
.account {
  padding: 40px 48px;

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 36px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 32px;
  }

  &__grid {
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 500px;
  }

  &__section {
    padding: 20px 24px;
  }

  &__field {
    margin-top: 14px;

    label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: #7A7066;
      margin-bottom: 4px;
    }

    input {
      width: 100%;
      padding: 10px 14px;
      border: 1.5px solid #E8E1D5;
      border-radius: 8px;
      font-size: 14px;
      color: #2F2918;
      background: #F7F3EE;

      &:focus {
        outline: none;
        border-color: #7A7066;
      }
    }
  }

  &__goals-list {
    font-size: 14px;
    color: #2F2918;
    margin: 10px 0;
  }

  &__protocol {
    font-size: 14px;
    color: #2F2918;
    margin: 10px 0;
  }

  &__btn {
    padding: 8px 18px;
    border-radius: 9999px;
    background: transparent;
    border: 1.5px solid #E8E1D5;
    color: #2F2918;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }

  &__social {
    margin-top: 10px;
  }

  &__social-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    color: #2F2918;
  }

  &__social-status {
    font-size: 12px;
    font-weight: 600;

    &.connected {
      color: #5A7A3A;
    }
  }

  &__logout {
    padding: 12px 24px;
    border-radius: 9999px;
    background: transparent;
    border: 1.5px solid #A03428;
    color: #A03428;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    margin-top: 20px;
    align-self: flex-start;

    &:hover {
      background: #F0D5CE;
    }
  }
}
</style>
