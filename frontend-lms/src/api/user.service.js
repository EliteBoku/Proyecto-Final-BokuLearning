import api from "./axios";

/**
 * Obtiene datos del usuario autenticado
 */
export async function getMe() {
  const res = await api.get("/api/users/me");
  return res.data;
}

/**
 * Actualiza perfil del usuario autenticado (multipart form)
 * formData: FormData { nombreCompleto, photo (File) }
 */
export async function updateMe(formData) {
  const res = await api.put("/api/users/me", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return res.data;
}

export default { getMe, updateMe };
