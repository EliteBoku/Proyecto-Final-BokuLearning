
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080", 
});

// Interceptor de request: añade Authorization y controla Content-Type
api.interceptors.request.use(
  (config) => {
    const rawToken = localStorage.getItem("authToken"); // puede ser "eyJ..." o "Bearer eyJ..."
    if (rawToken) {
      const token = rawToken.startsWith("Bearer ") ? rawToken : `Bearer ${rawToken}`;
      config.headers = config.headers || {};
      config.headers.Authorization = token;
    } else {
      config.headers = config.headers || {};
    }
    if (config.data instanceof FormData) {
      if (config.headers["Content-Type"] || config.headers["content-type"]) {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
      return config;
    }
    if (!config.headers["Content-Type"] && !config.headers["content-type"]) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
