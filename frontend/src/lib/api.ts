import axios from 'axios';

// Use Vite's development proxy by default. This keeps browser requests on the
// same origin and prevents CORS/port mismatches when the API runs separately.
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// ── Invoice API ───────────────────────────────────────────────
export interface InvoiceLineItem {
  productId?: string;
  description: string;
  quantity: number;
  price: number;
  gstPercent: number;
}

export interface CreateInvoicePayload {
  customerId: string;
  type: string;
  items: InvoiceLineItem[];
  discount?: number;
  shipping?: number;
  notes?: string;
  terms?: string;
  dueDate?: string;
}

export const invoiceApi = {
  getAll: () => api.get('/invoices'),
  getById: (id: string) => api.get(`/invoices/${id}`),
  create: (payload: CreateInvoicePayload) => api.post('/invoices', payload),
  updateStatus: (id: string, status: string) => api.patch(`/invoices/${id}/status`, { status }),
  delete: (id: string) => api.delete(`/invoices/${id}`),
};

// ── Purchase API ──────────────────────────────────────────────
export interface CreatePurchasePayload {
  supplierId: string;
  subtotal?: number;
  gstAmount?: number;
  total: number;
  status?: string;
  notes?: string;
  date?: string;
}

export interface CreateSupplierPayload {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  gst?: string;
  address?: string;
  city?: string;
  state?: string;
}

export const purchaseApi = {
  getAll:          (params?: Record<string, string>) => api.get('/purchases', { params }),
  create:          (payload: CreatePurchasePayload)  => api.post('/purchases', payload),
  updateStatus:    (id: string, status: string)      => api.patch(`/purchases/${id}/status`, { status }),
  delete:          (id: string)                      => api.delete(`/purchases/${id}`),
  getSuppliers:    ()                                => api.get('/purchases/suppliers'),
  createSupplier:  (payload: CreateSupplierPayload)  => api.post('/purchases/suppliers', payload),
};

// ── Expense API ───────────────────────────────────────────────
export interface CreateExpensePayload {
  category: string;
  description?: string;
  amount: number;
  date: string;
  paidTo?: string;
  method?: string;
  notes?: string;
}

export const expenseApi = {
  getAll: (params?: Record<string, string>) => api.get('/expenses', { params }),
  create: (payload: CreateExpensePayload) => api.post('/expenses', payload),
  update: (id: string, payload: Partial<CreateExpensePayload>) => api.put(`/expenses/${id}`, payload),
  delete: (id: string) => api.delete(`/expenses/${id}`),
};

// ── Payment API ───────────────────────────────────────────────
export interface CreatePaymentPayload {
  invoiceId?: string;
  customerId?: string;
  amount: number;
  method: string;
  reference?: string;
  notes?: string;
}

export const paymentApi = {
  getAll: (params?: Record<string, string>) => api.get('/payments', { params }),
  getById: (id: string) => api.get(`/payments/${id}`),
  create: (payload: CreatePaymentPayload) => api.post('/payments', payload),
  delete: (id: string) => api.delete(`/payments/${id}`),
};

// ── Product API ───────────────────────────────────────────────
export interface CreateProductPayload {
  name: string;
  sku?: string;
  barcode?: string;
  description?: string;
  category?: string;
  brand?: string;
  hsnCode?: string;
  gstPercent?: number;
  purchasePrice?: number;
  sellingPrice?: number;
  stock?: number;
  lowStockThreshold?: number;
  unit?: string;
  warehouse?: string;
}

export const productApi = {
  getAll: (params?: Record<string, string>) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (payload: CreateProductPayload) => api.post('/products', payload),
  update: (id: string, payload: Partial<CreateProductPayload>) => api.put(`/products/${id}`, payload),
  delete: (id: string) => api.delete(`/products/${id}`),
};
export interface CreateCustomerPayload {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  gst?: string;
  pan?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export const customerApi = {
  getAll: (params?: Record<string, string>) => api.get('/customers', { params }),
  getById: (id: string) => api.get(`/customers/${id}`),
  create: (payload: CreateCustomerPayload) => api.post('/customers', payload),
  update: (id: string, payload: Partial<CreateCustomerPayload>) => api.put(`/customers/${id}`, payload),
  delete: (id: string) => api.delete(`/customers/${id}`),
};
