import { API_BASE_URL } from "../../config";
import axios from 'axios';

const API_URL = `${API_BASE_URL}/api/order`;

const orderSummaryService = {
  // Login/Signup
  loginOrSignup: async (email, mobile) => {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, mobile });
      return response.data;
    } catch (error) {
      console.error('Login/Signup error:', error);
      throw error;
    }
  },

  // Delivery Address CRUD
  addDeliveryAddress: async (addressData) => {
    try {
      const response = await axios.post(`${API_URL}/add`, addressData);
      return response.data;
    } catch (error) {
      console.error('Add address error:', error);
      throw error;
    }
  },

  getDeliveryAddresses: async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Get addresses error:', error);
      throw error;
    }
  },

  updateDeliveryAddress: async (addressId, addressData) => {
    try {
      const response = await axios.put(`${API_URL}/update/${addressId}`, addressData);
      return response.data;
    } catch (error) {
      console.error('Update address error:', error);
      throw error;
    }
  },

  deleteDeliveryAddress: async (addressId) => {
    try {
      const response = await axios.delete(`${API_URL}/delete/${addressId}`);
      return response.data;
    } catch (error) {
      console.error('Delete address error:', error);
      throw error;
    }
  },

  // Order Summary
  getOrderSummary: async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/summary/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Get order summary error:', error);
      throw error;
    }
  },

  // Place Order
  placeOrder: async (orderData) => {
    try {
      const response = await axios.post(`${API_URL}/place-order`, orderData);
      return response.data;
    } catch (error) {
      console.error('Place order error:', error);
      throw error;
    }
  },

  // Pincode Check
  checkPincode: async (pincode) => {
    try {
      const response = await axios.post(`${API_URL}/check`, { pincode });
      return response.data;
    } catch (error) {
      console.error('Pincode check error:', error);
      throw error;
    }
  }
};

export default orderSummaryService;
