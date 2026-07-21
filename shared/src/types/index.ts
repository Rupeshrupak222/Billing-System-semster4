// ==================== USER ROLES ====================
export type UserRole =
  | 'SUPER_ADMIN'
  | 'OWNER'
  | 'ADMIN'
  | 'ACCOUNTANT'
  | 'CASHIER'
  | 'SALES_EXECUTIVE'
  | 'EMPLOYEE'
  | 'VIEWER';

// ==================== INVOICE TYPES ====================
export type InvoiceType =
  | 'TAX_INVOICE'
  | 'RETAIL_INVOICE'
  | 'ESTIMATE'
  | 'QUOTATION'
  | 'PROFORMA'
  | 'CREDIT_NOTE'
  | 'DEBIT_NOTE'
  | 'DELIVERY_CHALLAN';

export type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'CANCELLED';

// ==================== PAYMENT ====================
export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'NET_BANKING' | 'CHEQUE' | 'WALLET';

export type PaymentStatus = 'COMPLETED' | 'PENDING' | 'FAILED' | 'REFUNDED';

// ==================== EXPENSE CATEGORIES ====================
export type ExpenseCategory =
  | 'SALARY'
  | 'RENT'
  | 'MARKETING'
  | 'INTERNET'
  | 'ELECTRICITY'
  | 'FUEL'
  | 'MAINTENANCE'
  | 'MISC';

// ==================== INTERFACES ====================
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  companyId: string;
  isActive: boolean;
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  gst?: string;
  pan?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  logo?: string;
}

export interface Customer {
  id: string;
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
  outstanding: number;
  companyId: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku?: string;
  barcode?: string;
  description?: string;
  category?: string;
  brand?: string;
  hsnCode?: string;
  gstPercent: number;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
  unit?: string;
  warehouse?: string;
  images: string[];
  isActive: boolean;
  companyId: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: InvoiceType;
  status: InvoiceStatus;
  customerId: string;
  customer?: Customer;
  companyId: string;
  subtotal: number;
  gstAmount: number;
  discount: number;
  shipping: number;
  roundOff: number;
  total: number;
  paidAmount: number;
  notes?: string;
  terms?: string;
  dueDate?: string;
  items: InvoiceItem[];
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  productId?: string;
  product?: Product;
  description: string;
  quantity: number;
  price: number;
  gstPercent: number;
  gstAmount: number;
  amount: number;
  total: number;
}

export interface Payment {
  id: string;
  invoiceId?: string;
  customerId?: string;
  customer?: Customer;
  companyId: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
  status: PaymentStatus;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description?: string;
  amount: number;
  date: string;
  paidTo?: string;
  method?: string;
  companyId: string;
  createdAt: string;
}

// ==================== API RESPONSES ====================
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// ==================== GST ====================
export interface GstBreakdown {
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
  total: number;
}

export function calculateGst(amount: number, gstPercent: number, isInterState: boolean): GstBreakdown {
  const gstAmount = (amount * gstPercent) / 100;

  if (isInterState) {
    return {
      cgst: 0,
      sgst: 0,
      igst: gstAmount,
      cess: 0,
      total: gstAmount,
    };
  }

  return {
    cgst: gstAmount / 2,
    sgst: gstAmount / 2,
    igst: 0,
    cess: 0,
    total: gstAmount,
  };
}
