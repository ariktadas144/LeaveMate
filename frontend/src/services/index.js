import api from './api'

export const authService = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
}

export const leaveService = {
    apply: (data) => api.post('/leaves', data),
    getMyLeaves: () => api.get('/leaves/my'),
    getAllLeaves: (params) => api.get('/leaves', { params }),
    getLeaveById: (id) => api.get(`/leaves/${id}`),
    reviewLeave: (id, data) => api.patch(`/leaves/${id}/review`, data),
    getStats: () => api.get('/leaves/stats'),
}
