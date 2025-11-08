import React, { useState, useEffect, useCallback } from 'react';
import type { User } from './types';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { Editor } from './components/Editor';
import { storageService } from './services/storageService';
import { Loader } from './components/ui/Loader';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<'auth' | 'dashboard' | 'editor'>('auth');
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const user = storageService.getCurrentUser();
      if (user) {
        setCurrentUser(user);
        setActiveView('dashboard');
      }
    } catch (error) {
      console.error("Error loading user from session:", error);
      // If session is corrupt, log them out
      storageService.logout();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLogin = useCallback((user: User) => {
    setCurrentUser(user);
    setActiveView('dashboard');
  }, []);

  const handleLogout = useCallback(() => {
    storageService.logout();
    setCurrentUser(null);
    setActiveResumeId(null);
    setActiveView('auth');
  }, []);

  const handleSelectResume = useCallback((resumeId: string) => {
    setActiveResumeId(resumeId);
    setActiveView('editor');
  }, []);

  const handleCreateNew = useCallback(() => {
    if (!currentUser) return;
    const newResume = storageService.createNewResume(currentUser.id);
    setActiveResumeId(newResume.id);
    setActiveView('editor');
  }, [currentUser]);
  
  const handleNavigateToDashboard = useCallback(() => {
     setActiveResumeId(null);
     setActiveView('dashboard');
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-100">
        <Loader className="w-12 h-12 text-indigo-600" />
      </div>
    );
  }

  const renderContent = () => {
    if (activeView === 'editor' && activeResumeId && currentUser) {
      return (
        <Editor
          key={activeResumeId} // Force re-mount on resume change
          resumeId={activeResumeId}
          user={currentUser}
          onNavigateToDashboard={handleNavigateToDashboard}
          onLogout={handleLogout}
        />
      );
    }
    if (activeView === 'dashboard' && currentUser) {
      return (
        <Dashboard
          user={currentUser}
          onSelectResume={handleSelectResume}
          onCreateNew={handleCreateNew}
          onLogout={handleLogout}
        />
      );
    }
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
     <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
        {renderContent()}
    </div>
  )
}

export default App;