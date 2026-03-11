<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navigation -->
    <nav class="bg-white border-b border-gray-200 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span class="font-semibold text-lg text-gray-900">LeaveMate</span>
          </div>

          <!-- Nav Links -->
          <div class="hidden sm:flex items-center gap-1">
            <template v-if="authStore.isEmployee">
              <RouterLink to="/employee/dashboard" class="nav-link" active-class="nav-link-active">Dashboard</RouterLink>
              <RouterLink to="/employee/apply" class="nav-link" active-class="nav-link-active">Apply Leave</RouterLink>
              <RouterLink to="/employee/my-leaves" class="nav-link" active-class="nav-link-active">My Leaves</RouterLink>
            </template>
            <template v-else-if="authStore.isEmployer">
              <RouterLink to="/employer/dashboard" class="nav-link" active-class="nav-link-active">Dashboard</RouterLink>
              <RouterLink to="/employer/leaves" class="nav-link" active-class="nav-link-active">All Requests</RouterLink>
            </template>
          </div>

          <!-- User Menu -->
          <div class="flex items-center gap-3">
            <div class="hidden sm:block text-right">
              <p class="text-sm font-medium text-gray-900">{{ authStore.user?.name }}</p>
              <p class="text-xs text-gray-500 capitalize">{{ authStore.user?.role }}</p>
            </div>
            <button
              id="logout-button"
              @click="handleLogout"
              class="btn-secondary text-xs px-3 py-1.5"
            >
              Logout
            </button>
          </div>
        </div>

        <!-- Mobile Nav -->
        <div class="sm:hidden pb-3 flex gap-2 flex-wrap">
          <template v-if="authStore.isEmployee">
            <RouterLink to="/employee/dashboard" class="mobile-nav-link" active-class="mobile-nav-link-active">Dashboard</RouterLink>
            <RouterLink to="/employee/apply" class="mobile-nav-link" active-class="mobile-nav-link-active">Apply Leave</RouterLink>
            <RouterLink to="/employee/my-leaves" class="mobile-nav-link" active-class="mobile-nav-link-active">My Leaves</RouterLink>
          </template>
          <template v-else-if="authStore.isEmployer">
            <RouterLink to="/employer/dashboard" class="mobile-nav-link" active-class="mobile-nav-link-active">Dashboard</RouterLink>
            <RouterLink to="/employer/leaves" class="mobile-nav-link" active-class="mobile-nav-link-active">All Requests</RouterLink>
          </template>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.nav-link {
  @apply px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-150;
}
.nav-link-active {
  @apply bg-blue-50 text-blue-700;
}
.mobile-nav-link {
  @apply px-3 py-1.5 rounded-md text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-150;
}
.mobile-nav-link-active {
  @apply bg-blue-50 text-blue-700;
}
</style>
