import { defineStore } from 'pinia'
import { ref } from 'vue'
import { leaveService } from '@/services'

export const useLeaveStore = defineStore('leave', () => {
    const leaves = ref([])
    const stats = ref(null)
    const loading = ref(false)
    const error = ref(null)
    const successMessage = ref(null)

    function clearMessages() {
        error.value = null
        successMessage.value = null
    }

    async function applyLeave(payload) {
        loading.value = true
        clearMessages()
        try {
            const res = await leaveService.apply(payload)
            leaves.value.unshift(res.data.leave)
            successMessage.value = res.data.message
            return res.data
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to submit leave application'
            throw err
        } finally {
            loading.value = false
        }
    }

    async function fetchMyLeaves() {
        loading.value = true
        clearMessages()
        try {
            const res = await leaveService.getMyLeaves()
            leaves.value = res.data.leaves
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to fetch leave applications'
        } finally {
            loading.value = false
        }
    }

    async function fetchAllLeaves(params = {}) {
        loading.value = true
        clearMessages()
        try {
            const res = await leaveService.getAllLeaves(params)
            leaves.value = res.data.leaves
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to fetch leave applications'
        } finally {
            loading.value = false
        }
    }

    async function reviewLeave(id, status, reviewNote = '') {
        loading.value = true
        clearMessages()
        try {
            const res = await leaveService.reviewLeave(id, { status, reviewNote })
            const idx = leaves.value.findIndex((l) => l._id === id)
            if (idx !== -1) leaves.value[idx] = res.data.leave
            successMessage.value = res.data.message
            return res.data
        } catch (err) {
            error.value = err.response?.data?.message || 'Failed to review leave application'
            throw err
        } finally {
            loading.value = false
        }
    }

    async function fetchStats() {
        try {
            const res = await leaveService.getStats()
            stats.value = res.data.stats
        } catch (err) {
            console.error('Failed to fetch stats', err)
        }
    }

    return {
        leaves,
        stats,
        loading,
        error,
        successMessage,
        clearMessages,
        applyLeave,
        fetchMyLeaves,
        fetchAllLeaves,
        reviewLeave,
        fetchStats,
    }
})
