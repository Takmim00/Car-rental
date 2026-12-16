"use client";

import axios from "axios";
import {
  browserPopupRedirectResolver,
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
  useCallback,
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
  refreshProfile: () => Promise<void>;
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

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await axios.get<AppUser>("/api/auth/profile", {
        withCredentials: true,
      });
      setUser((prev) => ({
        uid: data.uid ?? prev?.uid,
        email: data.email ?? prev?.email ?? null,
        displayName: data.displayName ?? prev?.displayName ?? null,
        photoURL: data.photoURL ?? prev?.photoURL ?? null,
        role: data.role ?? prev?.role ?? "customer",
        phone: data.phone ?? prev?.phone ?? "",
        savedCarIds: data.savedCarIds ?? prev?.savedCarIds ?? [],
      }));
    } catch {
      // Ignore transient refresh errors
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser?.email) {
          const idToken = await currentUser.getIdToken();
          const { data } = await axios.post<{
            success: boolean;
            user?: AppUser;
          }>("/api/jwt", { idToken }, { withCredentials: true });

          const mergedUser: AppUser = {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName:
              data.user?.displayName ?? currentUser.displayName ?? null,
            photoURL: data.user?.photoURL ?? currentUser.photoURL ?? null,
            role: data.user?.role ?? "customer",
            phone: data.user?.phone ?? "",
            savedCarIds: data.user?.savedCarIds ?? [],
          };
          setUser(mergedUser);
        } else {
          setUser(null);
          await axios.get("/api/logout", { withCredentials: true });
        }
      } catch (error) {
        console.error("Auth sync error:", error);
        if (currentUser?.email) {
          setUser({
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            role: "customer",
            savedCarIds: [],
          });
        } else {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = () => {
    return signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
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
    refreshProfile,
  };

  return (
    <authContext.Provider value={authInfo}>{children}</authContext.Provider>
  );
};

export default AuthProvider;
