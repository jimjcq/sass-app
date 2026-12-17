

const API_URL = import.meta.env.VITE_API_URL;

export type CommissionType = "NONE" | "PERCENTAGE" | "FIXED";

export interface PaymentMethod {
  id: number;
  name: string;
  commissionType: CommissionType;
  commissionValue: number | string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethodInput {
  name: string;
  commissionType: CommissionType;
  commissionValue: number;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: unknown;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json() as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Ocurrió un error al procesar la solicitud.",
    );
  }

  return result.data;
}

// ==========================================
// LISTAR MÉTODOS DE PAGO
// ==========================================

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  return apiRequest<PaymentMethod[]>("/payment-methods");
}

// ==========================================
// CREAR MÉTODO DE PAGO
// ==========================================

export async function createPaymentMethod(
  data: PaymentMethodInput,
): Promise<PaymentMethod> {
  return apiRequest<PaymentMethod>("/payment-methods", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ==========================================
// ACTUALIZAR MÉTODO DE PAGO
// ==========================================

export async function updatePaymentMethod(
  id: number,
  data: Partial<PaymentMethodInput> & { isActive?: boolean },
): Promise<PaymentMethod> {
  return apiRequest<PaymentMethod>(`/payment-methods/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ==========================================
// DESACTIVAR MÉTODO DE PAGO
// ==========================================

export async function deactivatePaymentMethod(
  id: number,
): Promise<void> {
  await apiRequest<unknown>(`/payment-methods/${id}`, {
    method: "DELETE",
  });
}
