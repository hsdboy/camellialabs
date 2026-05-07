import { createStore } from 'vuex'

// --- 封装工具函数，方便处理 localStorage 存取和异常 ---  
const getStorage = (key) => {
    try {
        const value = localStorage.getItem(key)
        // 如果 localStorage 中有值则解析，没有则返回空对象  
        return value ? JSON.parse(value) : {}
    } catch (error) {
        console.error(`解析 localStorage 中 ${key} 失败:`, error)
        return {}
    }
}

const setStorage = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value))
}
// --------------------------------------------------  

const userInfo = {
    namespaced: true,
    state: {
        // 初始化时直接尝试从 localStorage 取值  
        // 这样就实现了"优先从 store 取，如果没有（比如刷新页面 store 清空了），就会取到 localStorage 里的旧值"  
        userQuesInfo: getStorage('userQuesInfo'),
        userInfo: getStorage('userInfo'),
        skinFeel: getStorage('skinFeel'),
        skinStatus: getStorage('skinStatus'),
    },
    mutations: {
        updateUserQuesInfo(state, payload) {
            // 1. 更新 store  
            state.userQuesInfo = { ...state.userQuesInfo, ...payload }
            console.log(state.userQuesInfo);

            // 2. 同步到 localStorage  
            setStorage('userQuesInfo', state.userQuesInfo)
        },
        updateUserInfo(state, payload) {
            // 1. 更新 store  
            state.userInfo = { ...state.userInfo, ...payload }
            // 2. 同步到 localStorage  
            setStorage('userInfo', state.userInfo)
        },
        updateSkinFeel(state, payload) {
            // 1. 更新 store  
            state.skinFeel = { ...state.skinFeel, ...payload }
            // 2. 同步到 localStorage  
            setStorage('skinFeel', state.skinFeel)
        },
        clearUserInfo(state) {
            state.userInfo = {}
            state.userQuesInfo = {}
            state.skinFeel = {}
            state.skinStatus = {}
            state.token = ''
            localStorage.clear()
        }
    },
    actions: {
        setUserQuesInfo({ commit }, data) {
            commit('updateUserQuesInfo', data)
        },
        setUserInfo({ commit }, data) {
            commit('updateUserInfo', data)
        },
        setSkinFeel({ commit }, data) {
            commit('updateSkinFeel', data)
        },
        clearUserInfo({ commit }) {
            commit('clearUserInfo')
        }
    },
    getters: {
        // Getters 保持不变即可，因为 state 初始化时已经处理了 localStorage 的兜底逻辑  
        userQuesInfo: state => state.userQuesInfo,
        userInfo: state => state.userInfo,
        skinFeel: state => state.skinFeel
    }
}

export default createStore({
    modules: {
        userInfo
    }
})  
