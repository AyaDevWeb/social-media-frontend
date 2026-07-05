const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3900";

export const Global = {
  baseUrl,
  urlApi: `${baseUrl}/api/`
};
