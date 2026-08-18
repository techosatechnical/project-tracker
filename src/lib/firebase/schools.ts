import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from './config';
import { School } from '../types';

export const getSchools = async (): Promise<School[]> => {
  const q = query(collection(db, 'schools'), orderBy('name'));
  const querySnapshot = await getDocs(q);
  const schools: School[] = [];
  querySnapshot.forEach((doc) => {
    schools.push({ id: doc.id, ...doc.data() } as School);
  });
  return schools;
};

export const getSchool = async (id: string): Promise<School | null> => {
  const docRef = doc(db, 'schools', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as School;
  }
  return null;
};

export const createSchool = async (data: Omit<School, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const newSchoolRef = doc(collection(db, 'schools'));
  const now = Date.now();
  await setDoc(newSchoolRef, {
    ...data,
    createdAt: now,
    updatedAt: now,
  });
  return newSchoolRef.id;
};

export const updateSchool = async (id: string, data: Partial<Omit<School, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  const schoolRef = doc(db, 'schools', id);
  await updateDoc(schoolRef, {
    ...data,
    updatedAt: Date.now(),
  });
};

export const deleteSchool = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, 'schools', id));
};
