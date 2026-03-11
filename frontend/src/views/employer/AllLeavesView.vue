<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-gray-900">All Leave Requests</h1>
        <p class="text-gray-500 mt-1">Review and manage employee leave applications.</p>
      </div>

      <!-- Messages -->
      <div v-if="leaveStore.successMessage" class="alert-success">{{ leaveStore.successMessage }}</div>
      <div v-if="leaveStore.error" class="alert-error">{{ leaveStore.error }}</div>

      <!-- Filters -->
      <div class="flex gap-2 flex-wrap">
        <button
          v-for="f in filters"
          :key="f"
          @click="setFilter(f)"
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
      <div v-if="leaveStore.loading" class="text-center py-12 text-gray-500">Loading leave requests...</div>

      <!-- Empty State -->
      <div v-else-if="leaveStore.leaves.length === 0" class="card px-6 py-12 text-center text-gray-500">
        No {{ activeFilter !== 'All' ? activeFilter.toLowerCase() : '' }} leave requests found.
      </div>

      <!-- Table -->
      <div v-else class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 text-sm">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <template v-for="leave in leaveStore.leaves" :key="leave._id">
                <tr>
                  <td class="px-6 py-4">
                    <div>
                      <p class="font-medium text-gray-900">{{ leave.employee?.name }}</p>
                      <p class="text-xs text-gray-400">{{ leave.employee?.department || 'No dept.' }}</p>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-gray-700 whitespace-nowrap">{{ leave.leaveType }}</td>
                  <td class="px-6 py-4 text-gray-500 whitespace-nowrap">
                    {{ formatDate(leave.startDate) }} – {{ formatDate(leave.endDate) }}
                  </td>
                  <td class="px-6 py-4 text-gray-500 whitespace-nowrap">{{ leave.totalDays }}</td>
                  <td class="px-6 py-4 text-gray-500 max-w-xs truncate" :title="leave.reason">{{ leave.reason }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <StatusBadge :status="leave.status" />
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <template v-if="leave.status === 'Pending'">
                      <div class="flex gap-2">
                        <button
                          :id="'approve-' + leave._id"
                          @click="openReview(leave, 'Approved')"
                          :disabled="leaveStore.loading"
                          class="btn-success"
                        >
                          Approve
                        </button>
                        <button
                          :id="'reject-' + leave._id"
                          @click="openReview(leave, 'Rejected')"
                          :disabled="leaveStore.loading"
                          class="btn-danger"
                        >
                          Reject
                        </button>
                      </div>
                    </template>
                    <span v-else class="text-gray-400 text-xs">Reviewed</span>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Review Modal -->
    <div
      v-if="reviewModal.open"
      class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
        <h3 class="text-lg font-semibold text-gray-900">
          {{ reviewModal.status }} Leave Request
        </h3>
        <p class="text-sm text-gray-600">
          Leave request for <strong>{{ reviewModal.leave?.employee?.name }}</strong> — {{ reviewModal.leave?.leaveType }} ({{ formatDate(reviewModal.leave?.startDate) }} – {{ formatDate(reviewModal.leave?.endDate) }})
        </p>
        <div>
          <label for="review-note" class="form-label">Note <span class="text-gray-400">(optional)</span></label>
          <textarea
            id="review-note"
            v-model="reviewNote"
            rows="3"
            class="form-textarea"
            :placeholder="reviewModal.status === 'Rejected' ? 'Provide a reason for rejection...' : 'Add an optional note...'"
            maxlength="300"
          ></textarea>
        </div>
        <div class="flex gap-3 justify-end">
          <button @click="closeModal" class="btn-secondary">Cancel</button>
          <button
            id="confirm-review"
            @click="confirmReview"
            :disabled="leaveStore.loading"
            :class="reviewModal.status === 'Approved' ? 'btn-success' : 'btn-danger'"
          >
            <span v-if="leaveStore.loading">Processing...</span>
            <span v-else>Confirm {{ reviewModal.status }}</span>
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useLeaveStore } from '@/stores/leave'
import AppLayout from '@/components/AppLayout.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const leaveStore = useLeaveStore()
const route = useRoute()

const filters = ['All', 'Pending', 'Approved', 'Rejected']
const activeFilter = ref('All')

const reviewModal = ref({ open: false, leave: null, status: '' })
const reviewNote = ref('')

function setFilter(f) {
  activeFilter.value = f
  leaveStore.clearMessages()
  const params = f !== 'All' ? { status: f } : {}
  leaveStore.fetchAllLeaves(params)
}

function openReview(leave, status) {
  reviewModal.value = { open: true, leave, status }
  reviewNote.value = ''
}

function closeModal() {
  reviewModal.value = { open: false, leave: null, status: '' }
  reviewNote.value = ''
}

async function confirmReview() {
  if (!reviewModal.value.leave) return
  try {
    await leaveStore.reviewLeave(reviewModal.value.leave._id, reviewModal.value.status, reviewNote.value)
    closeModal()
  } catch {
    // error shown in store
  }
}

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(() => {
  const statusFilter = route.query.status
  if (statusFilter && filters.includes(statusFilter)) {
    activeFilter.value = statusFilter
    leaveStore.fetchAllLeaves({ status: statusFilter })
  } else {
    leaveStore.fetchAllLeaves()
  }
})
</script>
