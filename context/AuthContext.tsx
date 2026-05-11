import React, { createContext, useEffect, useState, ReactNode } from 'react';
import { User, Role } from '../types';
import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  FirebaseUser,
} from '../services/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  loginWithEmailPassword: (email: string, password: string) => Promise<void>;
  registerWithEmailPassword: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  setRole: (role: Role) => void;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (updatedData: Partial<User>) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const mapFirebaseUserToLocalUser = (firebaseUser: FirebaseUser, overrideName?: string, phone?: string): User => {
    const baseName = overrideName || firebaseUser.displayName || firebaseUser.email || 'User';

    return {
      id: firebaseUser.uid,
      name: baseName,
      email: firebaseUser.email || '',
      phone,
      role: user?.role ?? Role.Client,
      avatarUrl: `https://i.pravatar.cc/150?u=${firebaseUser.uid}`,
    };
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser((current) => {
          if (current && current.id === firebaseUser.uid) {
            return current;
          }
          return mapFirebaseUserToLocalUser(firebaseUser);
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const loginWithEmailPassword = async (email: string, password: string) => {
    setError(null);
    const cred = await signInWithEmailAndPassword(auth, email, password);

    // Require verified email (OTP) before allowing full sign-in
    if (cred.user && !cred.user.emailVerified) {
      await signOut(auth);
      throw new Error('Please verify the OTP sent to your email before signing in.');
    }
  };

  const registerWithEmailPassword = async (name: string, email: string, password: string, phone?: string) => {
    setError(null);
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    // Use email verification email as "OTP" step
    if (cred.user) {
      await sendEmailVerification(cred.user);
      setUser(mapFirebaseUserToLocalUser(cred.user, name, phone));
    }
  };

  const setRole = (role: Role) => {
    setUser((current) => {
      if (!current) return null;
      return { ...current, role };
    });
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const sendPasswordReset = async (email: string) => {
    setError(null);
    await sendPasswordResetEmail(auth, email);
  };

  const updateUserProfile = (updatedData: Partial<User>) => {
    setUser(currentUser => {
        if (!currentUser) return null;
        
        return { ...currentUser, ...updatedData };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        loginWithEmailPassword,
        registerWithEmailPassword,
        setRole,
        sendPasswordReset,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
