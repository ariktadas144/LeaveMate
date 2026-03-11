<template>
  <AppLayout>
    <div class="max-w-2xl mx-auto space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Apply for Leave</h1>
        <p class="text-gray-500 mt-1">Fill in the details below to submit a leave request.</p>
      </div>

      <!-- Alert Messages -->
      <div v-if="leaveStore.successMessage" class="alert-success">{{ leaveStore.successMessage }}</div>
      <div v-if="leaveStore.error" class="alert-error">{{ leaveStore.error }}</div>
      <div v-if="validationError" class="alert-error">{{ validationError }}</div>

      <!-- Form -->
      <div class="card p-6">
        <form id="apply-leave-form" @submit.prevent="handleSubmit" class="space-y-5">
          <!-- Leave Type -->
          <div>
            <label for="leave-type" class="form-label">Leave Type <span class="text-red-500">*</span></label>
            <select id="leave-type" v-model="form.leaveType" required class="form-select">
              <option value="" disabled>Select leave type</option>
              <option v-for="type in leaveTypes" :key="type" :value="type">{{ type }}</option>
            </select>
          </div>

          <!-- Date Range -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="start-date" class="form-label">Start Date <span class="text-red-500">*</span></label>
              <input
                id="start-date"
                v-model="form.startDate"
                type="date"
                required
                :min="today"
                class="form-input"
                @change="validateDates"
              />
            </div>
            <div>
              <label for="end-date" class="form-label">End Date <span class="text-red-500">*</span></label>
              <input
                id="end-date"
                v-model="form.endDate"
                type="date"
                required
                :min="form.startDate || today"
                class="form-input"
                @change="validateDates"
              />
            </div>
          </div>

          <!-- Duration preview -->
          <div v-if="durationDays !== null" class="text-sm text-blue-700 bg-blue-50 border border-blue-100 rounded-md px-3 py-2">
            Duration: <strong>{{ durationDays }} day{{ durationDays > 1 ? 's' : '' }}</strong>
          </div>

          <!-- Reason -->
          <div>
            <label for="reason" class="form-label">Reason <span class="text-red-500">*</span></label>
            <textarea
              id="reason"
              v-model="form.reason"
              rows="4"
              required
              class="form-textarea"
              placeholder="Please provide a reason for your leave request (min. 10 characters)"
              minlength="10"
              maxlength="500"
            ></textarea>
            <p class="text-xs text-gray-400 mt-1 text-right">{{ form.reason.length }}/500</p>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 pt-2">
            <button
              id="submit-leave"
              type="submit"
              :disabled="leaveStore.loading || !!dateError"
              class="btn-primary flex-1"
            >
              <span v-if="leaveStore.loading">Submitting...</span>
              <span v-else>Submit Application</span>
            </button>
            <button type="button" @click="resetForm" class="btn-secondary">Reset</button>
          </div>
        </form>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLeaveStore } from '@/stores/leave'
import AppLayout from '@/components/AppLayout.vue'

const leaveStore = useLeaveStore()

const leaveTypes = ['Annual', 'Sick', 'Casual', 'Maternity', 'Paternity', 'Unpaid', 'Other']

const today = new Date().toISOString().split('T')[0]

const form = ref({
  leaveType: '',
  startDate: '',
  endDate: '',
  reason: '',
})

const validationError = ref('')
const dateError = ref('')

const durationDays = computed(() => {
  if (form.value.startDate && form.value.endDate) {
    const start = new Date(form.value.startDate)
    const end = new Date(form.value.endDate)
    if (end >= start) {
      return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
    }
  }
  return null
})

function validateDates() {
  dateError.value = ''
  validationError.value = ''
  if (form.value.startDate && form.value.endDate) {
    if (new Date(form.value.endDate) < new Date(form.value.startDate)) {
      dateError.value = 'End date must be on or after start date'
      validationError.value = dateError.value
    }
  }
}

async function handleSubmit() {
  validationError.value = ''
  leaveStore.clearMessages()

  if (form.value.reason.trim().length < 10) {
    validationError.value = 'Reason must be at least 10 characters'
    return
  }
  if (dateError.value) return

  try {
    await leaveStore.applyLeave(form.value)
    resetForm()
  } catch {
    // error already set in store
  }
}

function resetForm() {
  form.value = { leaveType: '', startDate: '', endDate: '', reason: '' }
  dateError.value = ''
  validationError.value = ''
}

onMounted(() => leaveStore.clearMessages())
</script>
