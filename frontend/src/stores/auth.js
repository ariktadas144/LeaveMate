import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services'

export const useAuthStore = defineStore('auth', () => {
    const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
    const token = ref(localStorage.getItem('token') || null)
    const loading = ref(false)
    const error = ref(null)

    const isAuthenticated = computed(() => !!token.value)
    const isEmployee = computed(() => user.value?.role === 'employee')
    const isEmployer = computed(() => user.value?.role === 'employer')

    function setAuth(userData, tokenValue) {
        user.value = userData
        token.value = tokenValue
        localStorage.setItem('user', JSON.stringify(userData))
        localStorage.setItem('token', tokenValue)
    }

    function clearAuth() {
        user.value = null
        token.value = null
        localStorage.removeItem('user')
        localStorage.removeItem('token')
    }

    async function register(payload) {
        loading.value = true
        error.value = null
        try {
            const res = await authService.register(payload)
            setAuth(res.data.user, res.data.token)
            return res.data
        } catch (err) {
            error.value = err.response?.data?.message || 'Registration failed'
            throw err
        } finally {
            loading.value = false
        }
    }

    async function login(payload) {
        loading.value = true
        error.value = null
        try {
            const res = await authService.login(payload)
            setAuth(res.data.user, res.data.token)
            return res.data
        } catch (err) {
            error.value = err.response?.data?.message || 'Login failed'
            throw err
        } finally {
            loading.value = false
        }
    }

    function logout() {
        clearAuth()
    }

    return {
        user,
        token,
        loading,
        error,
        isAuthenticated,
        isEmployee,
        isEmployer,
        register,
        login,
        logout,
    }
})
