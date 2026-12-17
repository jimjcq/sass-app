const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export type AdvanceMovementType =
  | "DEPOSIT"
  | "USAGE"
  | "REFUND"
  | "ADJUSTMENT";

export interface AdvancePaymentMethod {
  id: number;
  name: string;
}

export interface AdvanceMovement {
  id: string;
  type: AdvanceMovementType;
  amount: string | number;
  balanceAfter: string | number;
  description: string | null;
  createdAt: string;
  paymentMethod: AdvancePaymentMethod | null;
  invoice: { id: number } | null;
}

export interface ClientAdvanceAccount {
  client: {
    id: string;
    name: string;
  };
  balance: string | number;
  movements: AdvanceMovement[];
}

export interface CreateAdvanceDeposit {
  paymentMethodId: number;
  amount: number;
  description?: string;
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

export function getClientAdvances(clientId: string) {
  return request<ClientAdvanceAccount>(
    `/advances/${encodeURIComponent(clientId)}`
  );
}

export function createClientAdvanceDeposit(
  clientId: string,
  data: CreateAdvanceDeposit
) {
  return request<{
    account: {
      id: string;
      balance: string | number;
    };
    movement: AdvanceMovement;
  }>(`/advances/${encodeURIComponent(clientId)}/deposits`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
