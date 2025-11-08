
import React, { useState } from 'react';
import type { TemplateId, User } from '../types';
// FIX: Corrected the import path for the Loader component.
import { DownloadIcon, SaveIcon, HomeIcon, UserIcon, LogoutIcon } from './ui/Icons';
import { Loader } from './ui/Loader';

interface HeaderProps {
    template: TemplateId;
    setTemplate: (template: TemplateId) => void;
    handleDownloadPdf: () => void;
    isDownloading: boolean;
    currentUser: User;
    onLogout: () => void;
    onSave: () => void;
    isSaving: boolean;
    onNavigateToDashboard: () => void;
    resumeName: string;
    onResumeNameChange: (newName: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
    template, setTemplate, handleDownloadPdf, isDownloading, 
    currentUser, onLogout, onSave, isSaving, onNavigateToDashboard,
    resumeName, onResumeNameChange 
}) => {
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    
    return (
        <header className="sticky top-0 z-10 bg-white shadow-md p-4 flex justify-between items-center print:hidden">
            <div className="flex items-center gap-4">
                <button onClick={onNavigateToDashboard} className="flex items-center gap-2 text-slate-600 hover:text-indigo-600" title="Back to Dashboard">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.394 2.08a1 1 0 00-1.082.186l-6.5 7.5a1 1 0 00.77 1.634h13.836a1 1 0 00.77-1.634l-6.5-7.5a1 1 0 00-.294-.186zM10 4.118L14.092 9H5.908L10 4.118zM4 12a1 1 0 00-1 1v3a1 1 0 001 1h12a1 1 0 001-1v-3a1 1 0 00-1-1H4z" />
                    </svg>
                    <h1 className="text-2xl font-bold text-slate-800 hidden md:block">SM Resume Creators</h1>
                </button>
                <input 
                  type="text" 
                  value={resumeName}
                  onChange={(e) => onResumeNameChange(e.target.value)}
                  className="text-lg font-semibold border-b-2 border-transparent focus:border-indigo-500 outline-none bg-transparent"
                  placeholder="Resume Title"
                />
            </div>

            <div className="flex items-center gap-4">
                 <button
                    onClick={onNavigateToDashboard}
                    className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
                    title="Dashboard"
                >
                    <HomeIcon className="w-6 h-6"/>
                </button>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium hidden sm:inline">Template:</span>
                    <select
                        value={template}
                        onChange={(e) => setTemplate(e.target.value as TemplateId)}
                        className="rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                        <option value="classic">Classic</option>
                        <option value="modern">Modern</option>
                    </select>
                </div>
                 <button
                    onClick={onSave}
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-400 disabled:cursor-not-allowed"
                >
                    {isSaving ? <Loader className="w-5 h-5" /> : <SaveIcon className="w-5 h-5" />}
                    <span className='hidden md:inline'>{isSaving ? 'Saving...' : 'Save'}</span>
                </button>
                
                <button
                    onClick={handleDownloadPdf}
                    disabled={isDownloading}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
                >
                    {isDownloading ? <Loader className="w-5 h-5" /> : <DownloadIcon className="w-5 h-5" />}
                    <span className='hidden md:inline'>{isDownloading ? 'Downloading...' : 'Download PDF'}</span>
                </button>

                <div className="relative">
                    <button onClick={() => setIsUserMenuOpen(prev => !prev)} className="p-2 rounded-full hover:bg-slate-100 text-slate-600">
                        <UserIcon className="w-6 h-6"/>
                    </button>
                    {isUserMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
                           <div className="px-4 py-2 text-sm text-slate-700 border-b">
                               Signed in as <br /> <strong className="truncate">{currentUser.name}</strong>
                           </div>
                            <button onClick={onLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                                <LogoutIcon className="w-5 h-5"/>
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
