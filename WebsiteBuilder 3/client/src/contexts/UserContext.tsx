import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface UserContextType {
  userName: string | null;
  setUserName: (name: string) => void;
  clearUser: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const [userName, setUserNameState] = useState<string | null>(null);

  useEffect(() => {
    // Load user name from localStorage on initialization
    const savedUserName = localStorage.getItem('churchUserName');
    if (savedUserName) {
      setUserNameState(savedUserName);
    }
  }, []);

  const setUserName = (name: string) => {
    setUserNameState(name);
    localStorage.setItem('churchUserName', name);
  };

  const clearUser = () => {
    setUserNameState(null);
    localStorage.removeItem('churchUserName');
  };

  return (
    <UserContext.Provider value={{ userName, setUserName, clearUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}