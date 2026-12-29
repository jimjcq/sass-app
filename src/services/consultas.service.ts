

const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export interface DniResponse {
  mensaje: string;
  code: string;
  dni: string;
  dv: string;
  cliente: string;
  apellido_paterno: string;
  apellido_materno: string;
  nombres: string;
}

export async function consultarDni(
  dni: string
): Promise<DniResponse> {
  const response = await fetch(
    `${API_URL}/consultas/dni/${dni}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "No se pudo consultar el DNI."
    );
  }

  return result.data as DniResponse;
}
