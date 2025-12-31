// import { getToken, setToken, removeToken, getUser, setUser, removeUser } from '../utils/authHeader';

// //const API_URL = 'http://localhost:5000/api';
// const API_URL = 'http://localhost:59887/api/Auth';


// export const authService = {
//     async login(mobile, password) {
//         const response = await fetch(`${API_URL}/auth/login`, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json'
//             },
//             body: JSON.stringify({ mobile, password })
//         });

//         const data = await response.json();

//         if (data.success && data.token) {
//             setToken(data.token);
//             setUser(data.user);
//         }

//         return data;
//     },

//     async register(fullName, mobile, email, password) {
//         const response = await fetch(`${API_URL}/auth/register`, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json'
//             },
//             body: JSON.stringify({ fullName, mobile, email, password })
//         });

//         const data = await response.json();

//         if (data.success && data.token) {
//             setToken(data.token);
//             setUser(data.user);
//         }

//         return data;
//     },

//     logout() {
//         removeToken();
//         removeUser();
//         window.location.href = '/login';
//     },

//     isAuthenticated() {
//         return !!getToken();
//     },

//     getCurrentUser() {
//         return getUser();
//     },

//     getToken() {
//         return getToken();
//     }
// };

// export default authService;










//new line

// services/authService.js

import {
  getToken,
  setToken,
  removeToken,
  getUser,
  setUser,
  removeUser
} from "../utils/authHeader";
import axios from "axios";

// ⚠️ Backend Auth Controller base URL
// const API_URL = "http://localhost:59887/api/Auth";
const API_URL = `${import.meta.env.VITE_BACKEND_URL}/Auth`

export const authService = {
  async login(mobile, password) {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        mobile,
        password,
      });

      const data = response.data;

      if (data.success && data.token) {
        setToken(data.token);
        setUser(data.user);
      }

      return data;
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Login failed. Please try again.",
      };
    }
  },

  async register(fullName, mobile, email, password) {
    try {
      const response = await axios.post(`${API_URL}/register`, {
        fullName,
        mobile,
        email,
        password,
      });

      const data = response.data;

      if (data.success && data.token) {
        setToken(data.token);
        setUser(data.user);
      }

      return data;
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Registration failed. Please try again.",
      };
    }
  },

  logout() {
    removeToken();
    removeUser();
    window.location.href = "/login";
  },

  isAuthenticated() {
    return !!getToken();
  },

  getCurrentUser() {
    return getUser();
  },
};

export default authService;

// export const authService = {
//   async login(mobile, password) {
//     const response = await fetch(`${API_URL}/login`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({ mobile, password }),
//     });

//     const data = await response.json();

//     if (data.success && data.token) {
//       setToken(data.token);
//       setUser(data.user);
//     }

//     return data;
//   },

//   async register(fullName, mobile, email, password) {
//     const response = await fetch(`${API_URL}/register`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({ fullName, mobile, email, password }),
//     });

//     const data = await response.json();

//     if (data.success && data.token) {
//       setToken(data.token);
//       setUser(data.user);
//     }

//     return data;
//   },

//   logout() {
//     removeToken();
//     removeUser();
//     window.location.href = "/login";
//   },

//   isAuthenticated() {
//     return !!getToken();
//   },

//   getCurrentUser() {
//     return getUser();
//   },
// };

// export default authService;
