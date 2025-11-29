// src/services/auth.service.js
import api from "../api/axios";

const login = async (email, password) => {
  const resp = await api.post("/api/auth/signin", { email, password });
  // Backend: JwtResponseDTO tiene token y type ("Bearer")
  const token = resp.data.token;
  const type = resp.data.type ?? "Bearer";
  const bearer = `${type} ${token}`;
  // Guardar token y datos de usuario
  localStorage.setItem("authToken", bearer);
  localStorage.setItem("currentUser", JSON.stringify({
    id: resp.data.id,
    nombreCompleto: resp.data.nombreCompleto,
    email: resp.data.email,
    roles: resp.data.roles
  }));
  return resp.data;
};

const register = async (payload) => {
  const resp = await api.post("/api/auth/signup", payload);
  return resp.data;
};

const logout = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("currentUser");
};

const getCurrentUser = () => {
  const s = localStorage.getItem("currentUser");
  return s ? JSON.parse(s) : null;
};

export default { login, register, logout, getCurrentUser };
