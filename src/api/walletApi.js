import { authHeader } from '../utils/authHeader';
import axios from 'axios';

// const API_URL = 'http://localhost:59887/api';
const API_URL = `${import.meta.env.VITE_BACKEND_URL}`


export const walletApi = {
  // Get wallet balance
  async getBalance() {
    try {
      const response = await axios.get(`${API_URL}/Wallet/balance`, {
        headers: authHeader(),
      });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Add money to wallet
  async topup(amount, gateway = "Direct") {
    try {
      const response = await axios.post(
        `${API_URL}/Wallet/topup`,
        { amount, gateway },
        { headers: authHeader() }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Debit from wallet
  async debit(amount, narration = "") {
    try {
      const response = await axios.post(
        `${API_URL}/Wallet/debit`,
        { amount, narration },
        { headers: authHeader() }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Get transactions
  async getTransactions(page = 1, pageSize = 10) {
    try {
      const response = await axios.get(
        `${API_URL}/Wallet/transactions`,
        {
          params: { page, pageSize },
          headers: authHeader(),
        }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Get profile
  async getProfile() {
    try {
      const response = await axios.get(`${API_URL}/Profile`, {
        headers: authHeader(),
      });
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Update profile
  async updateProfile(data) {
    try {
      const response = await axios.put(
        `${API_URL}/Profile`,
        data,
        { headers: authHeader() }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await axios.post(
        `${API_URL}/Profile/change-password`,
        { currentPassword, newPassword },
        { headers: authHeader() }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },
};

/* ---------- Common Error Handler ---------- */
function handleError(error) {
  return {
    success: false,
    message:
      error.response?.data?.message ||
      "Something went wrong. Please try again.",
  };
}

export default walletApi;

// export const walletApi = {
//     // Get wallet balance
//     async getBalance() {
//         const response = await fetch(`${API_URL}/Wallet/balance`, {
//             method: 'GET',
//             headers: authHeader()
//         });
//         return response.json();
//     },

//     // Add money to wallet
//     async topup(amount, gateway = 'Direct') {
//         const response = await fetch(`${API_URL}/Wallet/topup`, {
//             method: 'POST',
//             headers: authHeader(),
//             body: JSON.stringify({ amount, gateway })
//         });
//         return response.json();
//     },

//     // Debit from wallet
//     async debit(amount, narration = '') {
//         const response = await fetch(`${API_URL}/Wallet/debit`, {
//             method: 'POST',
//             headers: authHeader(),
//             body: JSON.stringify({ amount, narration })
//         });
//         return response.json();
//     },

//     // Get transactions
//     async getTransactions(page = 1, pageSize = 10) {
//         const response = await fetch(`${API_URL}/Wallet/transactions?page=${page}&pageSize=${pageSize}`, {
//             method: 'GET',
//             headers: authHeader()
//         });
//         return response.json();
//     },

//     // Get profile
//     async getProfile() {
//         const response = await fetch(`${API_URL}/Profile`, {
//             method: 'GET',
//             headers: authHeader()
//         });
//         return response.json();
//     },

//     // Update profile
//     async updateProfile(data) {
//         const response = await fetch(`${API_URL}/Profile`, {
//             method: 'PUT',
//             headers: authHeader(),
//             body: JSON.stringify(data)
//         });
//         return response.json();
//     },

//     // Change password
//     async changePassword(currentPassword, newPassword) {
//         const response = await fetch(`${API_URL}/Profile/change-password`, {
//             method: 'POST',
//             headers: authHeader(),
//             body: JSON.stringify({ currentPassword, newPassword })
//         });
//         return response.json();
//     }
// };

// export default walletApi;
