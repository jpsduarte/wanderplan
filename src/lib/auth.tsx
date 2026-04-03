"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "./firebase";
import { loadProfile, saveProfile } from "./userProfile";
import type { UserProfile } from "@/types";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        let existingProfile = await loadProfile(firebaseUser.uid);

        // Google users: auto-create profile with display name and photo
        if (!existingProfile && firebaseUser.displayName) {
          existingProfile = {
            name: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL ?? undefined,
            createdAt: new Date().toISOString(),
          };
          await saveProfile(firebaseUser.uid, existingProfile);
        }

        // Keep photoURL in sync if it changed (e.g. user updated Google photo)
        if (existingProfile && firebaseUser.photoURL && existingProfile.photoURL !== firebaseUser.photoURL) {
          existingProfile = { ...existingProfile, photoURL: firebaseUser.photoURL };
          await saveProfile(firebaseUser.uid, { photoURL: firebaseUser.photoURL });
        }

        setProfile(existingProfile);
      } else {
        setProfile(null);
      }

      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    await saveProfile(user.uid, data);
    setProfile((prev) => (prev ? { ...prev, ...data } : (data as UserProfile)));
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signInWithGoogle, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
