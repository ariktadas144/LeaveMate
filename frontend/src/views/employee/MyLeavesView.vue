<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">My Leave Applications</h1>
          <p class="text-gray-500 mt-1">Track all your leave requests and their statuses.</p>
        </div>
        <RouterLink to="/employee/apply" class="btn-primary">+ Apply for Leave</RouterLink>
      </div>

      <!-- Filter -->
      <div class="flex gap-2 flex-wrap">
        <button
          v-for="f in filters"
          :key="f"
          @click="activeFilter = f"
          :class="[
            'px-3 py-1.5 text-sm font-medium rounded-md border transition-colors duration-150',
            activeFilter === f
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
          ]"
        >
          {{ f }}
        </button>
      </div>

      <!-- Loading -->
      <div v-if="leaveStore.loading" class="text-center py-12 text-gray-500">Loading...</div>
      <div v-else-if="leaveStore.error" class="alert-error">{{ leaveStore.error }}</div>

      <!-- Empty state -->
      <div v-else-if="filteredLeaves.length === 0" class="card px-6 py-12 text-center text-gray-500">
        <p class="text-base">No {{ activeFilter !== 'All' ? activeFilter.toLowerCase() : '' }} leave applications found.</p>
        <RouterLink to="/employee/apply" class="text-blue-600 hover:underline text-sm mt-2 inline-block">Apply for a leave →</RouterLink>
      </div>

      <!-- Leaves Table -->
      <div v-else class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 text-sm">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied On</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr v-for="leave in filteredLeaves" :key="leave._id">
                <td class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{{ leave.leaveType }}</td>
                <td class="px-6 py-4 text-gray-500 whitespace-nowrap">
                  {{ formatDate(leave.startDate) }} – {{ formatDate(leave.endDate) }}
                </td>
                <td class="px-6 py-4 text-gray-500 whitespace-nowrap">{{ leave.totalDays }}</td>
                <td class="px-6 py-4 text-gray-500 max-w-xs truncate" :title="leave.reason">{{ leave.reason }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <StatusBadge :status="leave.status" />
                </td>
                <td class="px-6 py-4 text-gray-500 whitespace-nowrap">{{ formatDate(leave.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Review Note display for rejected -->
      <div
        v-for="leave in rejectedWithNotes"
        :key="'note-' + leave._id"
        class="card p-4 border-l-4 border-red-400"
      >
        <p class="text-sm font-medium text-gray-700">
          <strong>{{ leave.leaveType }}</strong> leave rejected
          <span v-if="leave.reviewedBy"> by {{ leave.reviewedBy.name }}</span>:
        </p>
        <p class="text-sm text-gray-500 mt-1 italic">"{{ leave.reviewNote }}"</p>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLeaveStore } from '@/stores/leave'
import AppLayout from '@/components/AppLayout.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const leaveStore = useLeaveStore()

const filters = ['All', 'Pending', 'Approved', 'Rejected']
const activeFilter = ref('All')

const filteredLeaves = computed(() => {
  if (activeFilter.value === 'All') return leaveStore.leaves
  return leaveStore.leaves.filter(l => l.status === activeFilter.value)
})

const rejectedWithNotes = computed(() =>
  leaveStore.leaves.filter(l => l.status === 'Rejected' && l.reviewNote)
)

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(() => leaveStore.fetchMyLeaves())
</script>
