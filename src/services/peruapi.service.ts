

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export interface DniResponse {
  dni: string;
  dv: string;
  cliente: string;
  apellido_paterno: string;
  apellido_materno: string;
  nombres: string;
  mensaje: string;
  code: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export async function lookupDni(dni: string): Promise<DniResponse> {
  if (!/^\d{8}$/.test(dni)) {
    throw new Error("El DNI debe contener exactamente 8 dígitos.");
  }

  const response = await fetch(`${API_URL}/consultas/dni/${dni}`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  const result = await response.json() as ApiResponse<DniResponse>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "No se pudo consultar RENIEC.");
  }

  return result.data;
}

export function getDniFullName(data: DniResponse): string {
  return [
    data.nombres,
    data.apellido_paterno,
    data.apellido_materno,
  ]
    .filter(Boolean)
    .join(" ")
    .trim() || data.cliente || "";
}
