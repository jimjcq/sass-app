

const API_URL = import.meta.env.VITE_API_URL;

export interface InvoicePage {
  items: InvoiceListItem[];
  nextCursor: number | null;
  hasMore: boolean;
}

export interface InvoiceListItem {
  id: number;
  createdAt: string;
  total: string | number;
  commissionTotal: string | number;
  totalToPay: string | number;
  advanceAmount: string | number;

  // Estado de anulación
  isActive: boolean;
  cancelledAt: string | null;
  cancelledReason: string | null;

  client: {
    id: string;
    name: string;
  };

  user: {
    id: string;
    name: string;
  };
}

export interface InvoiceDetail extends InvoiceListItem {
  couponDiscount: string | number;

  details: {
    id: number;
    serviceId: number;
    quantity: number;
    price: string | number;
    discount: string | number;
    subtotal: string | number;
    service: {
      id: number;
      name: string;
      durationMinutes: number;
    };
  }[];

  payments: {
    id: number;
    paymentMethodId: number;
    baseAmount: string | number;
    commissionAmount: string | number;
    amount: string | number;
    paymentMethod: {
      id: number;
      name: string;
      commissionType: "NONE" | "PERCENTAGE" | "FIXED";
      commissionValue: string | number;
    };
  }[];
}

export interface SendInvoiceWhatsAppResult {
  invoiceId: number;
  clientId: string;
  recipientType: "BSUID" | "PHONE";
  recipient: string;
  mediaId: string;
  messageId: string | null;
  sent: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

async function request<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json() as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Error al consultar las boletas."
    );
  }

  return result.data;
}

export async function getInvoices(
  cursor?: number
): Promise<InvoicePage> {
  const params = cursor ? `?cursor=${cursor}` : "";
  return request<InvoicePage>(`/invoices${params}`);
}

export async function getInvoiceById(
  id: number
): Promise<InvoiceDetail> {
  return request<InvoiceDetail>(`/invoices/${id}`);
}

export async function createInvoice(data: {
  clientId: string;
  details: {
    serviceId: number;
    quantity: number;
    price: number;
  }[];
  payments: {
    paymentMethodId: number;
    baseAmount: number;
  }[];
  advanceAmount: number;
}): Promise<InvoiceDetail> {
  const response = await fetch(`${API_URL}/invoices`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json() as ApiResponse<InvoiceDetail>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "No se pudo registrar la venta."
    );
  }

  return result.data;
}

export async function getInvoicePdf(id: number): Promise<Blob> {
  const response = await fetch(`${API_URL}/invoices/${id}/pdf`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    let message = "No se pudo generar el PDF.";

    try {
      const result = await response.json();
      message = result.message || message;
    } catch {
      // La respuesta no contiene JSON.
    }

    throw new Error(message);
  }

  return response.blob();
}

/**
 * Envía la nota de venta PDF por WhatsApp.
 * El backend valida la ventana de 24 horas,
 * genera el PDF y lo envía mediante WhatsApp Cloud API.
 */
export async function sendInvoiceWhatsApp(
  id: number
): Promise<SendInvoiceWhatsAppResult> {
  const response = await fetch(
    `${API_URL}/invoices/${id}/send-whatsapp`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json() as ApiResponse<SendInvoiceWhatsAppResult>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "No se pudo enviar la nota de venta por WhatsApp."
    );
  }

  return result.data;
}

export async function cancelInvoice(
  id: number,
  reason: string
): Promise<{
  invoiceId: number;
  isActive: boolean;
  cancelledAt: string;
  cancelledReason: string;
  refundedAdvance: string | number;
}> {
  const response = await fetch(
    `${API_URL}/invoices/${id}/cancel`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ reason }),
    }
  );

  const result = await response.json() as ApiResponse<{
    invoiceId: number;
    isActive: boolean;
    cancelledAt: string;
    cancelledReason: string;
    refundedAdvance: string | number;
  }>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "No se pudo anular la boleta."
    );
  }

  return result.data;
}

