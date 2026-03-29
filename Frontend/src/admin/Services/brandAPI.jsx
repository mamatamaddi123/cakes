import { API_BASE_URL } from "../../config";
// src/Services/brandAPI.js
import axios from "axios";

const API_URL = `${API_BASE_URL}/api/brand`; // ✅ change to your backend base URL

export const brandAPI = {
  // ✅ Get all brands
  getBrands: async () => {
    const res = await axios.get(`${API_URL}/get`);
    return res.data;
  },

  // ✅ Get brands with product stats
  getBrandsWithStats: async () => {
    const res = await axios.get(`${API_URL}/stats`);
    return res.data;
  },

  // ✅ Get brand by ID
  getBrandById: async (id) => {
    const res = await axios.get(`${API_URL}/${id}`);
    return res.data;
  },

  // ✅ Create new brand
  createBrand: async (data) => {
    const res = await axios.post(`${API_URL}/add`, data);
    return res.data;
  },

  // ✅ Update brand
  updateBrand: async (id, data) => {
    const res = await axios.put(`${API_URL}/${id}`, data);
    return res.data;
  },

  // ✅ Delete brand
  deleteBrand: async (id) => {
    const res = await axios.delete(`${API_URL}/${id}`);
    return res.data;
  },

  // ✅ Update brand status (Active/Inactive toggle)
  updateBrandStatus: async (id, status) => {
    const res = await axios.put(`${API_URL}/${id}/status`, { status });
    return res.data;
  },
};
