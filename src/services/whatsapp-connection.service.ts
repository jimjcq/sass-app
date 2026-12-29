

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export type WhatsAppConnectionStatus =
  | "CONNECTED"
  | "DISCONNECTED"
  | "EXPIRED"
  | "ERROR";

export interface WhatsAppConnection {
  id: string;
  tenantId: string;
  wabaId: string;
  phoneNumberId: string;
  businessId: string | null;
  appId: string | null;
  phoneNumber: string;
  verifiedName: string | null;
  tokenExpiresAt: string | null;
  status: WhatsAppConnectionStatus;
  connectedAt: string | null;
  lastWebhookAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WhatsAppConnectionFormData {
  wabaId: string;
  phoneNumberId: string;
  businessId?: string | null;
  appId?: string | null;
  phoneNumber: string;
  verifiedName?: string | null;
  accessToken: string;
  tokenExpiresAt?: string | null;
}

export interface WhatsAppConnectionUpdateData {
  wabaId?: string;
  phoneNumberId?: string;
  businessId?: string | null;
  appId?: string | null;
  phoneNumber?: string;
  verifiedName?: string | null;
  accessToken?: string;
  tokenExpiresAt?: string | null;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Ocurrió un error.");
  }

  return result.data as T;
}

// Consultar conexión de la empresa
export function getWhatsAppConnection() {
  return request<WhatsAppConnection | null>("/whatsapp/connection");
}

// Registrar conexión
export function createWhatsAppConnection(
  data: WhatsAppConnectionFormData
) {
  return request<WhatsAppConnection>("/whatsapp/connection", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Actualizar conexión
export function updateWhatsAppConnection(
  data: WhatsAppConnectionUpdateData
) {
  return request<WhatsAppConnection>("/whatsapp/connection", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// Desconectar WhatsApp
export function disconnectWhatsAppConnection() {
  return request<{ message: string }>("/whatsapp/connection", {
    method: "DELETE",
  });
}

export interface WhatsAppWebhookConfig {
  slug: string;
  callbackUrl: string;
  verifyToken: string;
}

// Consultar configuración del webhook
export function getWhatsAppWebhookConfig() {
  return request<WhatsAppWebhookConfig>(
    "/whatsapp/connection/webhook/config"
  );
}
export function verifyWhatsAppConnection() {
  return request<{
    message: string;
    data: WhatsAppConnection;
    verified: boolean;
  }>("/whatsapp/connection/verify", {
    method: "POST",
  });
}

