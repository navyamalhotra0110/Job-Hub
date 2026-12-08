import { createContext, useContext, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useLocalStorage } from "../hooks/useLocalStorage";

const AuthContext = createContext(null);

const USERS_KEY = "jobhub_users";
const CURRENT_KEY = "jobhub_current_user";

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [users, setUsers] = useLocalStorage(USERS_KEY, []);

  const [currentUser, setCurrentUserState] = useState(() => {
    try {
      const raw =
        sessionStorage.getItem(CURRENT_KEY) ||
        localStorage.getItem(CURRENT_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      return session?.id ? session : null;
    } catch {
      return null;
    }
  });

  const [toastState, setToastState] = useState({
    visible: false,
    message: "",
    isError: false,
  });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, isError = false) => {
    setToastState({ visible: true, message, isError });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastState((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  const loginUser = useCallback((user, remember = false) => {
    localStorage.removeItem(CURRENT_KEY);
    sessionStorage.removeItem(CURRENT_KEY);

    const safeUser = { id: user.id, name: user.name, email: user.email };
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(CURRENT_KEY, JSON.stringify(safeUser));
    setCurrentUserState(safeUser);
  }, []);

  const logoutUser = useCallback(() => {
    localStorage.removeItem(CURRENT_KEY);
    sessionStorage.removeItem(CURRENT_KEY);
    setCurrentUserState(null);
    navigate("/login");
  }, [navigate]);

  const registerUser = useCallback(
    (newUser) => {
      setUsers((prev) => [...prev, newUser]);
    },
    [setUsers]
  );

  const updateUserProfile = useCallback(
    (userId, updates) => {
      let updatedUser = null;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id === userId) {
            updatedUser = { ...u, ...updates, updatedAt: new Date().toISOString() };
            return updatedUser;
          }
          return u;
        })
      );

      if (updatedUser) {
        const safeUser = {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
        };
        const storage = sessionStorage.getItem(CURRENT_KEY)
          ? sessionStorage
          : localStorage;
        storage.setItem(CURRENT_KEY, JSON.stringify(safeUser));
        setCurrentUserState(safeUser);
      }
    },
    [setUsers]
  );

  const getFullUserRecord = useCallback(
    (userId) => users.find((u) => u.id === userId) || null,
    [users]
  );

  return (
    <AuthContext.Provider
      value={{
        users,
        currentUser,
        loginUser,
        logoutUser,
        registerUser,
        updateUserProfile,
        getFullUserRecord,
        toastState,
        showToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}