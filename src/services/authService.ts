import api from "./api";
import type { AuthResponse, LoginRequest } from "../types";

export const loginPartner = async (
  credentials: LoginRequest
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};