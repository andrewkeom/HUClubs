import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";
import { clearSession, loadSession, saveSession } from "../lib/session";

export const AuthContext = createContext(null);

export default function AuthProvider(props) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      let session = null;
      try {
        session = await loadSession();
      } catch (e) {
        console.error(e);
      }

      if (!session) {
        setIsLoading(false);
        return;
      }

      setToken(session.token);
      setUser(session.user);
      setIsLoading(false);

      try {
        const freshUser = await apiRequest("/auth/me", {
          token: session.token,
        });
        setUser(freshUser);
        await saveSession(session.token, freshUser);
      } catch (e) {
        if (e.status === 401) {
          await logout();
        } else {
          console.error(e);
        }
      }
    }

    restoreSession();
  }, []);

  async function startSession(data) {
    await saveSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
  }

  async function login(email, password) {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: { email: email, password: password },
    });
    await startSession(data);
  }

  async function register(name, email, password) {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: { name: name, email: email, password: password },
    });
    await startSession(data);
  }

  async function logout() {
    try {
      await clearSession();
    } catch (e) {
      console.error(e);
    }
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext
      value={{ user, token, isLoading, login, register, logout }}
    >
      {props.children}
    </AuthContext>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
