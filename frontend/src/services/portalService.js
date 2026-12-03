import { apiRequest } from './api.js';

export const authService = {
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: payload }),
  getMe: () => apiRequest('/auth/me'),
};

export const lostFoundService = {
  list: () => apiRequest('/lost-found'),
  create: (formData) =>
    apiRequest('/lost-found', {
      method: 'POST',
      body: formData,
      isFormData: true,
    }),
  update: (id, payload) =>
    apiRequest(`/lost-found/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload,
    }),
  updateStatus: (id, status) =>
    apiRequest(`/lost-found/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  remove: (id) =>
    apiRequest(`/lost-found/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const complaintService = {
  list: () => apiRequest('/complaints'),
  create: (payload) =>
    apiRequest('/complaints', { method: 'POST', body: payload }),
  updateStatus: (id, status) =>
    apiRequest(`/complaints/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  remove: (id) =>
    apiRequest(`/complaints/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const volunteerService = {
  list: () => apiRequest('/volunteers'),
  register: (payload) =>
    apiRequest('/volunteers', { method: 'POST', body: payload }),
  updateStatus: (id, status) =>
    apiRequest(`/volunteers/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  remove: (id) =>
    apiRequest(`/volunteers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const notificationService = {
  list: () => apiRequest('/notifications'),
  markRead: (id) =>
    apiRequest(`/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    }),
  markAllRead: () =>
    apiRequest('/notifications/read-all', { method: 'PATCH' }),
};

export const chatService = {
  list: (channel) =>
    apiRequest(channel ? `/chat?channel=${encodeURIComponent(channel)}` : '/chat'),
  send: (payload) =>
    apiRequest('/chat', { method: 'POST', body: payload }),
  remove: (id) =>
    apiRequest(`/chat/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
