"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface UserProfile {
  name: string;
  email: string;
}

interface UserContextValue {
  profile: UserProfile | null;
  saveProfile: (profile: UserProfile) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  clearProfile: () => void;
}

const STORAGE_KEY = "minime_user_profile";

const UserContext = createContext<UserContextValue | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as UserProfile;
        setProfile(parsed);
      }
    } catch (error) {
      console.warn("Failed to parse user profile", error);
    }
  }, []);

  const persist = (next: UserProfile | null) => {
    setProfile(next);
    if (typeof window === "undefined") return;
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const saveProfile = (next: UserProfile) => {
    const normalized: UserProfile = {
      name: next.name.trim(),
      email: next.email.trim().toLowerCase(),
    };
    persist(normalized);
  };

  const updateProfile = (partial: Partial<UserProfile>) => {
    persist({
      name: partial.name?.trim() ?? profile?.name ?? "",
      email: partial.email?.trim().toLowerCase() ?? profile?.email ?? "",
    });
  };

  const clearProfile = () => persist(null);

  const value = useMemo(
    () => ({ profile, saveProfile, updateProfile, clearProfile }),
    [profile],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
