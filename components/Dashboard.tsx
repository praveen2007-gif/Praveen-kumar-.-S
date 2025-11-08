import React, { useState, useEffect } from 'react';
import type { User, ResumeData } from '../types';
import { storageService } from '../services/storageService';
import { Loader } from './ui/Loader';
import { PlusIcon, TrashIcon, LogoutIcon, UserIcon } from './ui/Icons';
import { ClassicTemplate } from './templates/ClassicTemplate';

interface DashboardProps {
  user: User;
  onSelectResume: (resumeId: string) => void;
  onCreateNew: () => void;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onSelectResume, onCreateNew, onLogout }) => {
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const userResumes = storageService.getResumes(user.id);
    setResumes(userResumes);
    setIsLoading(false);
  }, [user.id]);

  const handleDelete = (resumeId: string) => {
      if(window.confirm("Are you sure you want to delete this resume? This action cannot be undone.")){
          storageService.deleteResume(user.id, resumeId);
          setResumes(prev => prev.filter(r => r.id !== resumeId));
      }
  }

  return (
    <div className="min-h-screen bg-slate-100">
        <header className="sticky top-0 z-10 bg-white shadow-md p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-800" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.394 2.08a1 1 0 00-1.082.186l-6.5 7.5a1 1 0 00.77 1.634h13.836a1 1 0 00.77-1.634l-6.5-7.5a1 1 0 00-.294-.186zM10 4.118L14.092 9H5.908L10 4.118zM4 12a1 1 0 00-1 1v3a1 1 0 001 1h12a1 1 0 001-1v-3a1 1 0 00-1-1H4z" />
                </svg>
                <h1 className="text-2xl font-bold text-slate-800">My Resumes</h1>
            </div>
            <div className="relative">
                <button onClick={() => setIsUserMenuOpen(prev => !prev)} className="flex items-center gap-2 p-2 rounded-full hover:bg-slate-100 text-slate-600">
                    <span className="font-medium hidden sm:inline">{user.name}</span>
                    <UserIcon className="w-6 h-6"/>
                </button>
                {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
                        <button onClick={onLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                            <LogoutIcon className="w-5 h-5"/>
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </header>

        <main className="p-4 md:p-8">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
                <Loader className="w-10 h-10 text-indigo-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                <button 
                    onClick={onCreateNew}
                    className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 hover:bg-white hover:border-indigo-500 hover:text-indigo-500 transition-colors"
                >
                    <PlusIcon className="w-12 h-12 mb-2" />
                    <span className="font-semibold">Create New Resume</span>
                </button>

              {resumes.map((resume) => (
                <div key={resume.id} className="group relative bg-white rounded-lg shadow-md overflow-hidden">
                    <div 
                        className="p-2 border-b-2 cursor-pointer transform scale-[0.2] origin-top-left h-[275px] pointer-events-none"
                    >
                         <ClassicTemplate data={resume} />
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                         <button 
                            onClick={() => onSelectResume(resume.id)}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity font-semibold"
                        >
                            Edit
                        </button>
                    </div>

                    <div className="p-4 bg-white border-t flex justify-between items-center">
                         <p className="font-semibold truncate" title={resume.name}>{resume.name}</p>
                         <button onClick={() => handleDelete(resume.id)} className="p-1 text-slate-400 hover:text-red-500 opacity-50 group-hover:opacity-100 transition-opacity">
                             <TrashIcon className="w-5 h-5"/>
                         </button>
                    </div>
                </div>
              ))}
            </div>
          )}
        </main>
    </div>
  );
};
