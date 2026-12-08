import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const getStoredCustomer = () => {
  try {
    const raw = localStorage.getItem('customer');
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem('customer');
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [customer, setCustomer] = useState(() => getStoredCustomer());

  const role = customer?.role || null;

  const login = (customerData, jwtToken) => {
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('customer', JSON.stringify(customerData));
    setToken(jwtToken);
    setCustomer(customerData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('customer');
    setToken(null);
    setCustomer(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
