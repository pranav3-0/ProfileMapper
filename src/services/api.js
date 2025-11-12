import axios from "axios";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:4000";

export const api = axios.create({ baseURL: API_URL });

export const profilesAPI = {
    getAll: () => api.get("/profiles"),
    getById: (id) => api.get(`/profiles/${id}`),
    create: (profile) => api.post("/profiles", profile),
    update: (id, profile) => api.put(`/profiles/${id}`, profile),
    remove: (id) => api.delete(`/profiles/${id}`)
};

export const getGoogleMapsApiKey = () => api.get("/api/google-maps-key");

export const geocodeAddress = (address) => api.get("/api/geocode", { params: { address } });