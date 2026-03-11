<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Employer Dashboard</h1>
        <p class="text-gray-500 mt-1">Overview of all leave requests in your organization.</p>
      </div>

      <!-- Stats -->
      <div v-if="leaveStore.stats" class="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div class="card p-5 sm:col-span-1">
          <p class="text-sm font-medium text-gray-500">Employees</p>
          <p class="text-3xl font-bold text-blue-600 mt-1">{{ leaveStore.stats.employeeCount }}</p>
        </div>
        <div class="card p-5">
          <p class="text-sm font-medium text-gray-500">Total Requests</p>
          <p class="text-3xl font-bold text-gray-900 mt-1">{{ leaveStore.stats.total }}</p>
        </div>
        <div class="card p-5">
          <p class="text-sm font-medium text-gray-500">Pending</p>
          <p class="text-3xl font-bold text-yellow-600 mt-1">{{ leaveStore.stats.pending }}</p>
        </div>
        <div class="card p-5">
          <p class="text-sm font-medium text-gray-500">Approved</p>
          <p class="text-3xl font-bold text-green-600 mt-1">{{ leaveStore.stats.approved }}</p>
        </div>
        <div class="card p-5">
          <p class="text-sm font-medium text-gray-500">Rejected</p>
          <p class="text-3xl font-bold text-red-600 mt-1">{{ leaveStore.stats.rejected }}</p>
        </div>
      </div>
      <div v-else class="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div v-for="i in 5" :key="i" class="card p-5 animate-pulse">
          <div class="h-3 bg-gray-200 rounded mb-3 w-2/3"></div>
          <div class="h-8 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>

      <!-- Quick links -->
      <div class="flex gap-3 flex-wrap">
        <RouterLink to="/employer/leaves" class="btn-primary">View All Requests</RouterLink>
        <RouterLink to="/employer/leaves?status=Pending" class="btn-secondary">Review Pending</RouterLink>
      </div>

      <!-- Pending requests list -->
      <div class="card">
        <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 class="text-base font-semibold text-gray-900">Recent Pending Requests</h2>
          <RouterLink to="/employer/leaves" class="text-sm text-blue-600 hover:underline">View all →</RouterLink>
        </div>
        <div v-if="leaveStore.loading" class="px-6 py-10 text-center text-gray-500">Loading...</div>
        <div v-else-if="pendingLeaves.length === 0" class="px-6 py-10 text-center text-gray-500">
          No pending requests at the moment.
        </div>
        <ul v-else class="divide-y divide-gray-100">
          <li v-for="leave in pendingLeaves.slice(0, 5)" :key="leave._id" class="px-6 py-4 flex items-center justify-between gap-4">
            <div class="flex-1 min-w-0">
              <p class="font-medium text-gray-900 truncate">{{ leave.employee?.name }}</p>
              <p class="text-sm text-gray-500 truncate">{{ leave.leaveType }} • {{ formatDate(leave.startDate) }} – {{ formatDate(leave.endDate) }}</p>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <StatusBadge :status="leave.status" />
            </div>
          </li>
        </ul>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useLeaveStore } from '@/stores/leave'
import AppLayout from '@/components/AppLayout.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const leaveStore = useLeaveStore()

const pendingLeaves = computed(() => leaveStore.leaves.filter(l => l.status === 'Pending'))

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(async () => {
  await Promise.all([leaveStore.fetchAllLeaves(), leaveStore.fetchStats()])
})
</script>
