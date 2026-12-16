"use client";

import axios from "axios";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type UserCredential,
} from "firebase/auth";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { auth } from "@/lib/firebase";
import type { AppUser } from "@/types";

export interface AuthContextType {
  user: AppUser | null;
  setUser: Dispatch<SetStateAction<AppUser | null>>;
  createNewUser: (email: string, password: string) => Promise<UserCredential>;
  logout: () => Promise<void>;
  userLogin: (email: string, password: string) => Promise<UserCredential>;
  loading: boolean;
  handleGoogleLogin: () => Promise<UserCredential>;
  updateUserProfile: (name: string, photo: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

export const authContext = createContext<AuthContextType | null>(null);

export function useAuth(): AuthContextType {
  const ctx = useContext(authContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

const googleProvider = new GoogleAuthProvider();

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const createNewUser = (email: string, password: string) => {
    setLoading(true);
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const userLogin = (email: string, password: string) => {
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    setLoading(true);
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser?.email) {
          const normalizedUser: AppUser = {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
          };
          setUser(normalizedUser);
          await axios.post(
            "/api/jwt",
            { email: currentUser.email },
            { withCredentials: true }
          );
        } else {
          setUser(null);
          await axios.get("/api/logout", { withCredentials: true });
        }
      } catch (error) {
        console.error("Auth sync error:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = () => {
    return signInWithPopup(auth, googleProvider);
  };

  const updateUserProfile = async (name: string, photo: string) => {
    if (!auth.currentUser) return;
    await updateProfile(auth.currentUser, {
      displayName: name,
      photoURL: photo,
    });
  };

  const resetPassword = (email: string) => {
    return sendPasswordResetEmail(auth, email);
  };

  const authInfo: AuthContextType = {
    user,
    setUser,
    createNewUser,
    logout,
    userLogin,
    loading,
    handleGoogleLogin,
    updateUserProfile,
    resetPassword,
  };

  return (
    <authContext.Provider value={authInfo}>{children}</authContext.Provider>
  );
};

export default AuthProvider;
