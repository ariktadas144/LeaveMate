import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Lazy-loaded views
const LoginView = () => import('@/views/LoginView.vue')
const RegisterView = () => import('@/views/RegisterView.vue')
const EmployeeDashboard = () => import('@/views/employee/DashboardView.vue')
const ApplyLeave = () => import('@/views/employee/ApplyLeaveView.vue')
const MyLeaves = () => import('@/views/employee/MyLeavesView.vue')
const EmployerDashboard = () => import('@/views/employer/DashboardView.vue')
const AllLeaves = () => import('@/views/employer/AllLeavesView.vue')
const NotFound = () => import('@/views/NotFoundView.vue')

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'Login', component: LoginView, meta: { guest: true } },
    { path: '/register', name: 'Register', component: RegisterView, meta: { guest: true } },

    // Employee routes
    {
        path: '/employee',
        meta: { requiresAuth: true, role: 'employee' },
        children: [
            { path: '', redirect: '/employee/dashboard' },
            { path: 'dashboard', name: 'EmployeeDashboard', component: EmployeeDashboard },
            { path: 'apply', name: 'ApplyLeave', component: ApplyLeave },
            { path: 'my-leaves', name: 'MyLeaves', component: MyLeaves },
        ],
    },

    // Employer routes
    {
        path: '/employer',
        meta: { requiresAuth: true, role: 'employer' },
        children: [
            { path: '', redirect: '/employer/dashboard' },
            { path: 'dashboard', name: 'EmployerDashboard', component: EmployerDashboard },
            { path: 'leaves', name: 'AllLeaves', component: AllLeaves },
        ],
    },

    { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 }),
})

// Navigation guards
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    // Redirect authenticated users away from guest pages
    if (to.meta.guest && authStore.isAuthenticated) {
        const dest = authStore.isEmployee ? '/employee/dashboard' : '/employer/dashboard'
        return next(dest)
    }

    // Require auth
    if (to.meta.requiresAuth) {
        if (!authStore.isAuthenticated) {
            return next({ name: 'Login', query: { redirect: to.fullPath } })
        }
        // Role check
        if (to.meta.role && authStore.user?.role !== to.meta.role) {
            const dest = authStore.isEmployee ? '/employee/dashboard' : '/employer/dashboard'
            return next(dest)
        }
    }

    next()
})

export default router
