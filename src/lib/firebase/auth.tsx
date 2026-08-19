'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from './config';
import { onAuthStateChanged, User as FirebaseUser, signInWithPopup, GoogleAuthProvider, signOut as firebaseSignOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { User } from '../types';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signInWithGoogle: async () => { },
  signOut: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch or create user document in Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userRef);

        let userData: User;
        const email = firebaseUser.email || '';
        const isAdmin = [
          'mdtechosa@gmail.com',
          'techosatechnical@gmail.com',
          'sidvitechosa@gmail.com'
        ].includes(email);

        if (userDoc.exists()) {
          userData = { id: userDoc.id, ...userDoc.data() } as User;
          // Upgrade existing users if they are in the admin list
          if (isAdmin && (userData.role !== 'Admin' || userData.status !== 'approved')) {
            userData.role = 'Admin';
            userData.status = 'approved';
            await setDoc(userRef, { role: 'Admin', status: 'approved' }, { merge: true });
          }
        } else {
          userData = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || 'Unknown',
            email: email,
            role: isAdmin ? 'Admin' : 'Employee',
            status: isAdmin ? 'approved' : 'pending',
          };
          await setDoc(userRef, {
            name: userData.name,
            email: userData.email,
            role: userData.role,
            status: userData.status,
          });
        }
        setUser(userData);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Error signing in with Google', error);
      throw error;
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
