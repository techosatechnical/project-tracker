import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, orderBy, where } from 'firebase/firestore';
import { db } from './config';
import { Project } from '../types';

export const getProjects = async (schoolId?: string): Promise<Project[]> => {
  let q;
  if (schoolId) {
    q = query(collection(db, 'projects'), where('schoolId', '==', schoolId), orderBy('createdAt', 'desc'));
  } else {
    q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
  }

  const querySnapshot = await getDocs(q);
  const projects: Project[] = [];
  querySnapshot.forEach((doc) => {
    projects.push({ id: doc.id, ...doc.data() } as Project);
  });
  return projects;
};

export const getProject = async (id: string): Promise<Project | null> => {
  const docRef = doc(db, 'projects', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Project;
  }
  return null;
};

export const createProject = async (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const newProjectRef = doc(collection(db, 'projects'));
  const now = Date.now();
  await setDoc(newProjectRef, {
    ...data,
    createdAt: now,
    updatedAt: now,
  });
  return newProjectRef.id;
};

export const updateProject = async (id: string, data: Partial<Omit<Project, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  const projectRef = doc(db, 'projects', id);
  await updateDoc(projectRef, {
    ...data,
    updatedAt: Date.now(),
  });
};

export const deleteProject = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, 'projects', id));
};
