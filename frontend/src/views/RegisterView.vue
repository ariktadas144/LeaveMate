<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- Header -->
      <div class="text-center">
        <div class="mx-auto w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
          <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-gray-900">LeaveMate</h1>
        <p class="mt-2 text-gray-500">Create your account</p>
      </div>

      <!-- Form -->
      <div class="card p-8">
        <div v-if="errorMsg" class="alert-error mb-4">{{ errorMsg }}</div>

        <form id="register-form" @submit.prevent="handleRegister" class="space-y-5">
          <div>
            <label for="reg-name" class="form-label">Full Name</label>
            <input
              id="reg-name"
              v-model="form.name"
              type="text"
              required
              class="form-input"
              placeholder="John Doe"
              minlength="2"
            />
          </div>

          <div>
            <label for="reg-email" class="form-label">Email address</label>
            <input
              id="reg-email"
              v-model="form.email"
              type="email"
              required
              class="form-input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label for="reg-password" class="form-label">Password</label>
            <input
              id="reg-password"
              v-model="form.password"
              type="password"
              required
              class="form-input"
              placeholder="Min. 6 characters"
              minlength="6"
            />
            <p v-if="form.password && form.password.length < 6" class="text-xs text-red-500 mt-1">
              Password must be at least 6 characters
            </p>
          </div>

          <div>
            <label for="reg-role" class="form-label">I am a</label>
            <select id="reg-role" v-model="form.role" required class="form-select">
              <option value="" disabled>Select your role</option>
              <option value="employee">Employee</option>
              <option value="employer">Employer</option>
            </select>
          </div>

          <div>
            <label for="reg-department" class="form-label">Department <span class="text-gray-400">(optional)</span></label>
            <input
              id="reg-department"
              v-model="form.department"
              type="text"
              class="form-input"
              placeholder="e.g. Engineering"
            />
          </div>

          <button
            id="register-submit"
            type="submit"
            :disabled="authStore.loading || isPasswordInvalid"
            class="btn-primary w-full"
          >
            <span v-if="authStore.loading">Creating account...</span>
            <span v-else>Create Account</span>
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-gray-600">
          Already have an account?
          <RouterLink to="/login" class="text-blue-600 hover:text-blue-500 font-medium">Sign in</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const form = ref({ name: '', email: '', password: '', role: '', department: '' })
const errorMsg = ref('')

const isPasswordInvalid = computed(() => form.value.password.length > 0 && form.value.password.length < 6)

async function handleRegister() {
  errorMsg.value = ''
  if (!form.value.role) {
    errorMsg.value = 'Please select a role'
    return
  }
  try {
    await authStore.register(form.value)
    const dest = authStore.isEmployee ? '/employee/dashboard' : '/employer/dashboard'
    router.push(dest)
  } catch {
    errorMsg.value = authStore.error || 'Registration failed. Please try again.'
  }
}
</script>
