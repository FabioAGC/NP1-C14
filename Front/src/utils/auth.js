const AUTH_KEYS = ['token', 'userType', 'isAuthenticated'];

export const getSession = () => {
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');

  return {
    token,
    userType,
    isAuthenticated: Boolean(token)
  };
};

export const saveSession = ({ token, userType }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('userType', userType);
  localStorage.setItem('isAuthenticated', 'true');
};

export const clearSession = () => {
  AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
};
