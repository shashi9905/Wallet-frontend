// export function authHeader() {
//     const token = localStorage.getItem('token');

//     if (token) {
//         return {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json'
//         };
//     }

//     return {
//         'Content-Type': 'application/json'
//     };
// }

// export function getToken() {
//     return localStorage.getItem('token');
// }

// export function setToken(token) {
//     localStorage.setItem('token', token);
// }

// export function removeToken() {
//     localStorage.removeItem('token');
// }

// export function getUser() {
//     const userStr = localStorage.getItem('user');
//     if (userStr) {
//         try {
//             return JSON.parse(userStr);
//         } catch {
//             return null;
//         }
//     }
//     return null;
// }

// export function setUser(user) {
//     localStorage.setItem('user', JSON.stringify(user));
// }

// export function removeUser() {
//     localStorage.removeItem('user');
// }













//new line



export function authHeader() {
  const token = localStorage.getItem('token');

  if (token) {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  return { 'Content-Type': 'application/json' };
}

export function getToken() {
  return localStorage.getItem('token');
}

export function setToken(token) {
  localStorage.setItem('token', token);
}

export function removeToken() {
  localStorage.removeItem('token');
}

export function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

export function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

export function removeUser() {
  localStorage.removeItem('user');
}
