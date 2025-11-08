import type { User, ResumeData } from '../types';
import { initialResumeData } from './initialData';

const USERS_KEY = 'sm_resume_users';
const RESUMES_KEY_PREFIX = 'sm_resume_data_';
const SESSION_KEY = 'sm_resume_session';

// VERY simple "hashing" for demonstration. DO NOT use in production.
const hash = (str: string) => `hashed_${str.split('').reverse().join('')}`;

const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const getUserResumes = (userId: string): ResumeData[] => {
  const resumes = localStorage.getItem(`${RESUMES_KEY_PREFIX}${userId}`);
  return resumes ? JSON.parse(resumes) : [];
};

const saveUserResumes = (userId: string, resumes: ResumeData[]) => {
  localStorage.setItem(`${RESUMES_KEY_PREFIX}${userId}`, JSON.stringify(resumes));
};

export const storageService = {
  signup: (name: string, email: string, password: string): User | null => {
    const users = getUsers();
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return null; // User already exists
    }
    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash: hash(password),
    };
    users.push(newUser);
    saveUsers(users);
    return newUser;
  },

  login: (email: string, password: string): User | null => {
    const users = getUsers();
    const user = users.find(u => u.email === email);
    if (user && user.passwordHash === hash(password)) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return user;
    }
    return null;
  },
  
  logout: () => {
    sessionStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser: (): User | null => {
    const userJson = sessionStorage.getItem(SESSION_KEY);
    return userJson ? JSON.parse(userJson) : null;
  },

  getResumes: (userId: string): ResumeData[] => {
    return getUserResumes(userId);
  },

  getResume: (userId: string, resumeId: string): ResumeData | null => {
    const resumes = getUserResumes(userId);
    return resumes.find(r => r.id === resumeId) || null;
  },

  saveResume: (userId: string, resumeData: ResumeData): ResumeData => {
    let resumes = getUserResumes(userId);
    const existingIndex = resumes.findIndex(r => r.id === resumeData.id);
    if (existingIndex > -1) {
      resumes[existingIndex] = resumeData;
    } else {
      resumes.push(resumeData);
    }
    saveUserResumes(userId, resumes);
    return resumeData;
  },

  createNewResume: (userId: string): ResumeData => {
    const newResume: ResumeData = {
        ...initialResumeData,
        id: crypto.randomUUID(),
        name: 'Untitled Resume',
    };
    let resumes = getUserResumes(userId);
    resumes.push(newResume);
    saveUserResumes(userId, resumes);
    return newResume;
  },

  deleteResume: (userId: string, resumeId: string): void => {
    let resumes = getUserResumes(userId);
    const updatedResumes = resumes.filter(r => r.id !== resumeId);
    saveUserResumes(userId, updatedResumes);
  }
};