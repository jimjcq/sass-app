

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export interface Client {
  id: string;
  name: string;
  dni: string | null;
  phone: string | null;
  birthdayDay: number | null;
  birthdayMonth: number | null;
  username: string | null;
  waId: string | null;
  bsuid: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
}

export interface WhatsAppContactMatch {
  id: string;
  name: string | null;
  phone: string | null;
  waId: string | null;
  bsuid: string | null;
  connectionId: string;
}

export interface ClientLookupResult {
  type: "CLIENT" | "WHATSAPP_CONTACT" | "NOT_FOUND";
  clients: Client[];
  whatsappContacts: WhatsAppContactMatch[];
}

export interface ClientFormData {
  name: string;
  dni?: string;
  phone?: string;
  birthdayDay?: number | null;
  birthdayMonth?: number | null;
  username?: string | null;
  waId?: string;
  bsuid?: string;
}

export interface ClientsList {
  clients: Client[];
  nextCursor: string | null;
  hasMore: boolean;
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

export function getClients(
  params: {
    search?: string;
    limit?: number;
    cursor?: string;
  } = {}
) {
  const query = new URLSearchParams();

  if (params.search) query.set("search", params.search);
  if (params.limit) query.set("limit", String(params.limit));
  if (params.cursor) query.set("cursor", params.cursor);

  return request<ClientsList>(`/clients?${query.toString()}`);
}

export function createClient(data: ClientFormData) {
  return request<Client>("/clients", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateClient(
  id: string,
  data: Partial<ClientFormData>
) {
  return request<Client>(`/clients/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deactivateClient(id: string) {
  return request<{ message: string }>(`/clients/${id}`, {
    method: "DELETE",
  });
}

export function lookupClients(search: string) {
  const query = new URLSearchParams({ q: search });

  return request<ClientLookupResult>(
    `/clients/lookup?${query.toString()}`
  );
}
export async function extractWhatsAppName(search: string) {
  const query = new URLSearchParams({ q: search });

  return request<{ name: string | null }>(
    `/clients/extract-whatsapp-name?${query.toString()}`
  );
}
export function getClientById(id: string) {
  return request<Client>(`/clients/${id}`);
}
