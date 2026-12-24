

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export interface ServiceCategory {
  id: number;
  tenantId: string;
  name: string;
  color: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface Service {
  id: number;
  tenantId: string;
  categoryId: number | null;
  name: string;
  description: string | null;
  price: string | number;
  priceMax: string | number | null;
  durationMinutes: number;
  color: string | null;
  sortOrder: number;
  isActive: boolean;
  category: ServiceCategory | null;
}

export interface CategoryData {
  name: string;
  color?: string | null;
  sortOrder?: number;
}

export interface ServiceData {
  name: string;
  description?: string | null;
  categoryId?: number | null;
  price: number;
  priceMax?: number | null;
  durationMinutes: number;
  color?: string | null;
  sortOrder?: number;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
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

export const getServices = () =>
  request<Service[]>("/services");

export const createService = (data: ServiceData) =>
  request<Service>("/services", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateService = (id: number, data: Partial<ServiceData> & { isActive?: boolean }) =>
  request<Service>(`/services/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deactivateService = (id: number) =>
  request<{ message: string }>(`/services/${id}`, { method: "DELETE" });

export const getServiceCategories = () =>
  request<ServiceCategory[]>("/service-categories");

export const createServiceCategory = (data: CategoryData) =>
  request<ServiceCategory>("/service-categories", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateServiceCategory = (
  id: number,
  data: Partial<CategoryData> & { isActive?: boolean }
) =>
  request<ServiceCategory>(`/service-categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deactivateServiceCategory = (id: number) =>
  request<{ message: string }>(`/service-categories/${id}`, {
    method: "DELETE",
  });
export const getFrequentServices = () =>
  request<Service[]>("/services/frequent");

export const searchServices = (search: string) =>
  request<Service[]>(
    `/services/search?q=${encodeURIComponent(search)}`
  );
export interface ServiceCatalogPage {
  items: Service[];
  hasMore: boolean;
  nextSkip: number | null;
}

export const getServiceCatalog = (
  skip = 0,
  limit = 20
) =>
  request<ServiceCatalogPage>(
    `/services/catalog?skip=${skip}&limit=${limit}`
  );
