import { http } from "@/api/http";

export const announcementService = {
  async getAll() {
    const response = await http.get("/announcements");
    return response.data;
  },
  async get(id) {
    const response = await http.get(`/announcements/${id}`);
    return response.data;
  },
  async create(data) {
    const response = await http.post("/announcements", data);
    return response.data;
  },
  async update(id, data) {
    const response = await http.put(`/announcements/${id}`, data);
    return response.data;
  },
  async delete(id) {
    const response = await http.delete(`/announcements/${id}`);
    return response.data;
  },
  async getActive() {
    const response = await http.get("/announcements/active");
    return response.data;
  },
};
