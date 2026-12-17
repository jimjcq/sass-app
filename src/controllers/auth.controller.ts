import { login } from "../services/auth.service";
import type { LoginCredentials } from "../services/auth.service";

export const loginController = async (
  credentials: LoginCredentials
) => {
  return login(credentials);
};
