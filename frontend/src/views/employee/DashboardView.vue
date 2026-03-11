<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- Page Header -->
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Welcome back, {{ authStore.user?.name }}!</h1>
        <p class="text-gray-500 mt-1">Here's an overview of your leave requests.</p>
      </div>

      <!-- Loading -->
      <div v-if="leaveStore.loading" class="text-center py-12">
        <p class="text-gray-500">Loading your leaves...</p>
      </div>

      <template v-else>
        <!-- Stats Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="card p-5">
            <p class="text-sm font-medium text-gray-500">Total Applied</p>
            <p class="text-3xl font-bold text-gray-900 mt-1">{{ totalCount }}</p>
          </div>
          <div class="card p-5">
            <p class="text-sm font-medium text-gray-500">Pending</p>
            <p class="text-3xl font-bold text-yellow-600 mt-1">{{ pendingCount }}</p>
          </div>
          <div class="card p-5">
            <p class="text-sm font-medium text-gray-500">Approved</p>
            <p class="text-3xl font-bold text-green-600 mt-1">{{ approvedCount }}</p>
          </div>
          <div class="card p-5">
            <p class="text-sm font-medium text-gray-500">Rejected</p>
            <p class="text-3xl font-bold text-red-600 mt-1">{{ rejectedCount }}</p>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="flex gap-3">
          <RouterLink to="/employee/apply" class="btn-primary">Apply for Leave</RouterLink>
          <RouterLink to="/employee/my-leaves" class="btn-secondary">View All</RouterLink>
        </div>

        <!-- Recent Leaves -->
        <div class="card">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-base font-semibold text-gray-900">Recent Leave Applications</h2>
          </div>
          <div v-if="recentLeaves.length === 0" class="px-6 py-10 text-center text-gray-500">
            <p>No leave applications yet.</p>
            <RouterLink to="/employee/apply" class="text-blue-600 hover:underline text-sm mt-1 inline-block">Apply for your first leave →</RouterLink>
          </div>
          <ul v-else class="divide-y divide-gray-100">
            <li v-for="leave in recentLeaves" :key="leave._id" class="px-6 py-4 flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">{{ leave.leaveType }} Leave</p>
                <p class="text-sm text-gray-500">{{ formatDate(leave.startDate) }} – {{ formatDate(leave.endDate) }} ({{ leave.totalDays }} day<span v-if="leave.totalDays > 1">s</span>)</p>
              </div>
              <StatusBadge :status="leave.status" />
            </li>
          </ul>
        </div>
      </template>
    </div>
  </AppLayout>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useLeaveStore } from '@/stores/leave'
import AppLayout from '@/components/AppLayout.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const authStore = useAuthStore()
const leaveStore = useLeaveStore()

const totalCount = computed(() => leaveStore.leaves.length)
const pendingCount = computed(() => leaveStore.leaves.filter(l => l.status === 'Pending').length)
const approvedCount = computed(() => leaveStore.leaves.filter(l => l.status === 'Approved').length)
const rejectedCount = computed(() => leaveStore.leaves.filter(l => l.status === 'Rejected').length)
const recentLeaves = computed(() => leaveStore.leaves.slice(0, 5))

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(() => leaveStore.fetchMyLeaves())
</script>
