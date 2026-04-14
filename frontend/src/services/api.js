import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

API.interceptors.request.use((config) => {
  const tokens = JSON.parse(localStorage.getItem('tokens') || 'null');
  if (tokens?.access) {
    config.headers.Authorization = `Bearer ${tokens.access}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const tokens = JSON.parse(localStorage.getItem('tokens') || 'null');
      if (tokens?.refresh) {
        try {
          const res = await axios.post('/api/auth/token/refresh/', { refresh: tokens.refresh });
          const newTokens = { ...tokens, access: res.data.access };
          localStorage.setItem('tokens', JSON.stringify(newTokens));
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return API(originalRequest);
        } catch {
          localStorage.removeItem('tokens');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const register = (data) => API.post('/auth/register/', data);
export const login = (data) => API.post('/auth/login/', data);
export const getProfile = () => API.get('/auth/profile/');
export const updateProfile = (data) => API.patch('/auth/profile/', data);

// Menu
export const getCategories = () => API.get('/menu/categories/');
export const getMenuItems = (params) => API.get('/menu/items/', { params });
export const getMenuItem = (id) => API.get(`/menu/items/${id}/`);
export const createMenuItem = (data) => API.post('/menu/items/', data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateMenuItem = (id, data) => API.patch(`/menu/items/${id}/`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteMenuItem = (id) => API.delete(`/menu/items/${id}/`);
export const createCategory = (data) => API.post('/menu/categories/', data);
export const updateCategory = (id, data) => API.patch(`/menu/categories/${id}/`, data);
export const deleteCategory = (id) => API.delete(`/menu/categories/${id}/`);

// Cart
export const getCart = () => API.get('/cart/');
export const addToCart = (data) => API.post('/cart/add/', data);
export const updateCartItem = (id, data) => API.patch(`/cart/item/${id}/`, data);
export const removeCartItem = (id) => API.delete(`/cart/item/${id}/`);
export const clearCart = () => API.delete('/cart/clear/');

// Orders
export const placeOrder = (data) => API.post('/orders/place/', data);
export const getOrders = () => API.get('/orders/');
export const getOrder = (id) => API.get(`/orders/${id}/`);

// Bookings
export const createBooking = (data) => API.post('/bookings/create/', data);
export const getBookings = () => API.get('/bookings/');
export const getAvailability = (params) => API.get('/bookings/availability/', { params });
export const updateBooking = (id, data) => API.patch(`/bookings/${id}/`, data);

// Gallery
export const getGallery = (params) => API.get('/gallery/', { params });

// Reviews
export const getReviews = () => API.get('/reviews/');
export const createReview = (data) => API.post('/reviews/', data);

// Coupons
export const validateCoupon = (data) => API.post('/coupons/validate/', data);

// Admin
export const getAdminDashboard = () => API.get('/admin/dashboard/');
export const updateOrderStatus = (id, data) => API.patch(`/orders/${id}/`, data);
export const getAllOrders = (params) => API.get('/orders/', { params });
export const getCustomers = () => API.get('/auth/customers/');

// Staff Management
export const getStaff = (params) => API.get('/auth/staff/', { params });
export const createStaff = (data) => API.post('/auth/staff/', data);
export const updateStaff = (id, data) => API.patch(`/auth/staff/${id}/`, data);
export const deleteStaff = (id) => API.delete(`/auth/staff/${id}/`);

// Kitchen
export const getKitchenOrders = () => API.get('/kitchen/');
export const assignChef = (itemId, data) => API.post(`/kitchen/assign/${itemId}/`, data);
export const markDishCooked = (itemId) => API.post(`/kitchen/mark-cooked/${itemId}/`);
export const getChefQueue = () => API.get('/kitchen/my-queue/');
export const approveEdit = (itemId, data) => API.post(`/kitchen/approve-edit/${itemId}/`, data);
export const approveCancel = (orderId, data) => API.post(`/kitchen/approve-cancel/${orderId}/`, data);

// Order Actions
export const editOrder = (orderId, data) => API.post(`/orders/${orderId}/edit/`, data);
export const cancelOrder = (orderId) => API.post(`/orders/${orderId}/cancel/`);
export const requestBill = (orderId) => API.post(`/orders/${orderId}/request-bill/`);

// Bills
export const getBills = (params) => API.get('/bills/', { params });
export const markBillPaid = (billId) => API.post(`/bills/${billId}/mark-paid/`);

// Help Requests
export const createHelpRequest = (data) => API.post('/bookings/help/', data);
export const getHelpRequests = (params) => API.get('/bookings/help/list/', { params });
export const updateHelpRequest = (id, data) => API.patch(`/bookings/help/${id}/`, data);

// Notifications
export const getNotifications = () => API.get('/notifications/');
export const markNotificationRead = (id) => API.post(`/notifications/${id}/read/`);
export const markAllNotificationsRead = () => API.post('/notifications/read-all/');
export const getUnreadCount = () => API.get('/notifications/unread-count/');

// Feedback
export const getFeedbackQuestions = () => API.get('/reviews/feedback/questions/');
export const createFeedbackQuestion = (data) => API.post('/reviews/feedback/questions/', data);
export const submitFeedback = (data) => API.post('/reviews/feedback/submit/', data);
export const getFeedbackResponses = (params) => API.get('/reviews/feedback/responses/', { params });

export default API;
