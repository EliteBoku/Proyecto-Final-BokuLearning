import React, { useEffect, useState } from "react";
import AuthContext from "./AuthContext";
import authService from "../../api/auth.service";
import userService from "../../api/user.service";

const normalizeUser = (data) => {
  if (!data) return null;
  return {
    ...data,
    photoPath: data.photoPath ?? data.photo_path ?? null,
    photoUrl: data.photoUrl ?? data.photo_url ?? null,
    avatarUrl: data.avatarUrl ?? data.avatar_url ?? null,
    rol: data.rol ?? data.role ?? null,
    enrollments: data.enrollments ?? data.enrollments_list ?? data.enrolled ?? [],
  };
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("currentUser");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
    } else {
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token"); 
    }
    window.dispatchEvent(new Event("authChanged"));
  }, [user]);

  useEffect(() => {
    function onStorage(e) {
      if (e.key === "currentUser") {
        try {
          setUser(e.newValue ? JSON.parse(e.newValue) : null);
        } catch {
          setUser(null);
        }
      }
      if (e.key === "token" && !e.newValue) {
        setUser(null);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // AL MONTAR: si hay token, pedir el usuario completo al backend
  useEffect(() => {
    const tryLoadMe = async () => {
      const token = localStorage.getItem("token");
      if (!token) return; // Si no hay token, no hacemos nada
      
      try {
        const resp = await userService.getMe();
        const normalized = normalizeUser(resp);
        setUser(normalized);
      } catch (err) {
        console.error("Error fetching /api/users/me:", err);
        setUser(null);
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
      }
    };
    tryLoadMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    // 1. Llamamos al servicio
    const resp = await authService.login(email, password);
    if (resp.token) {
        localStorage.setItem("token", resp.token);
    } else if (resp.data && resp.data.token) {
        localStorage.setItem("token", resp.data.token);
    }
    try {
      const me = await userService.getMe();
      const normalized = normalizeUser(me);
      setUser(normalized);
      return normalized;
    } catch (err) {
      console.warn("Login success but getMe failed, using minimal resp:", err);
      const currentUser = {
        id: resp.id,
        nombreCompleto: resp.nombreCompleto ?? resp.name ?? null,
        email: resp.email,
        roles: resp.roles ?? resp.authorities ?? [],
      };
      const normalized = normalizeUser(currentUser);
      setUser(normalized);
      return normalized;
    }
  };

  const logout = () => {
    if (authService.logout) authService.logout();
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    window.dispatchEvent(new Event("authChanged"));
  };

  const value = {
    user,
    setUser,
    login,
    logout,
    isAuthenticated: Boolean(user),
    isInstructorOrAdmin: () =>
      Boolean(user?.roles?.some((r) => /INSTRUCTOR|ADMIN/i.test(String(r)))),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;