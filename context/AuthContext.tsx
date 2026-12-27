"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "../lib/firebase";
import { syncCheckoutStorage } from "@/lib/checkoutDraft";
import { invalidateCustomerProfile, readCustomerProfile } from "@/lib/customerProfileClient";

interface AuthContextType {
  user: User | null;
  userData: any | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let revision = 0;
    let previousUid: string | undefined;
    const unsubscribeAuth = onAuthStateChanged(auth, async firebaseUser => {
      const current = ++revision;
      syncCheckoutStorage(firebaseUser ? "user:" + firebaseUser.uid : "guest");
      if (previousUid !== firebaseUser?.uid) invalidateCustomerProfile(previousUid);
      previousUid = firebaseUser?.uid;
      setUser(firebaseUser);
      setUserData(null);
      setLoading(Boolean(firebaseUser));
      if (!firebaseUser) return;

      try {
        const profile = await readCustomerProfile(firebaseUser.uid);
        if (revision === current) setUserData(profile);
      } catch (error) {
        if (revision === current) console.error("Error fetching user data:", error);
      } finally {
        if (revision === current) setLoading(false);
      }
    });

    return () => { revision++; unsubscribeAuth(); };
  }, []);

  return (
    <AuthContext.Provider value={{ user, userData, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
