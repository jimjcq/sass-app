

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  dni: string | null;
  phone: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  dni?: string;
  phone?: string;
}

export interface UsersList {
  users: AppUser[];
  nextCursor: string | null;
  hasMore: boolean;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Ocurrió un error.");
  }

  return result.data as T;
}

export async function getUsers(params?: {
  search?: string;
  limit?: number;
  cursor?: string;
}): Promise<UsersList> {
  const query = new URLSearchParams();

  if (params?.search) query.set("search", params.search);
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.cursor) query.set("cursor", params.cursor);

  const response = await fetch(
    `${API_URL}/users?${query.toString()}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return handleResponse<UsersList>(response);
}

export async function createUser(
  data: CreateUserData
): Promise<AppUser> {
  const response = await fetch(`${API_URL}/users`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse<AppUser>(response);
}

export async function changeUserPassword(
  userId: string,
  password: string
): Promise<void> {
  const response = await fetch(
    `${API_URL}/users/${encodeURIComponent(userId)}/password`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    }
  );

  await handleResponse<unknown>(response);
}

