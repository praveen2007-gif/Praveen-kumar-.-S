
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ResumeForm } from './ResumeForm';
import { ResumePreview } from './ResumePreview';
import type { TemplateId, ResumeData, User } from '../types';
import { Header } from './Header';
import { storageService } from '../services/storageService';
import { Loader } from './ui/Loader';

// FIX: Declare global properties for external libraries to resolve TypeScript errors.
declare global {
    interface Window {
        jspdf: any;
        html2canvas: any;
    }
}

interface EditorProps {
    resumeId: string;
    user: User;
    onNavigateToDashboard: () => void;
    onLogout: () => void;
}

export const Editor: React.FC<EditorProps> = ({ resumeId, user, onNavigateToDashboard, onLogout }) => {
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [template, setTemplate] = useState<TemplateId>('classic');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const resumePreviewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const data = storageService.getResume(user.id, resumeId);
    if (data) {
        setResumeData(data);
    } else {
        // Handle case where resume is not found, maybe navigate back
        onNavigateToDashboard();
    }
  }, [resumeId, user.id, onNavigateToDashboard]);
  
  const updateField = useCallback(<T extends keyof ResumeData>(
    section: T,
    field: keyof ResumeData[T],
    value: string
  ) => {
    setResumeData((prev) => {
        if (!prev) return null;
        return {
            ...prev,
            [section]: {
                ...(prev[section] as object),
                [field]: value,
            },
        };
    });
  }, []);

  const handleResumeNameChange = useCallback((newName: string) => {
      setResumeData(prev => prev ? { ...prev, name: newName } : null);
  }, []);
  
  const handleSave = useCallback(async () => {
    if (!resumeData) return;
    setIsSaving(true);
    try {
        await new Promise(res => setTimeout(res, 500)); // Simulate network delay
        storageService.saveResume(user.id, resumeData);
    } catch (error) {
        console.error("Failed to save resume", error);
        alert("Error: Could not save your resume.");
    } finally {
        setIsSaving(false);
    }
  }, [resumeData, user.id]);

  const handleDownloadPdf = useCallback(async () => {
    if (!resumeData) return;
    const { jsPDF } = window.jspdf;
    const html2canvas = window.html2canvas;
    
    if (!resumePreviewRef.current || !jsPDF || !html2canvas) {
      console.error("PDF generation libraries not loaded or ref not available.");
      return;
    }

    setIsDownloading(true);
    
    try {
      const originalWidth = resumePreviewRef.current.style.width;
      resumePreviewRef.current.style.width = `1056px`; 

      const canvas = await html2canvas(resumePreviewRef.current, { scale: 2, useCORS: true, logging: false });

      resumePreviewRef.current.style.width = originalWidth;
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const ratio = canvas.width / pdfWidth;
      const calculatedHeight = canvas.height / ratio;

      if (calculatedHeight > pdfHeight) {
          const pageHeight = pdf.internal.pageSize.getHeight();
          let heightLeft = calculatedHeight;
          let position = 0;
          
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, calculatedHeight);
          heightLeft -= pageHeight;
          
          while (heightLeft > 0) {
              position = heightLeft - calculatedHeight;
              pdf.addPage();
              pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, calculatedHeight);
              heightLeft -= pageHeight;
          }
      } else {
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, calculatedHeight);
      }
      
      pdf.save(`${resumeData.personalInfo.name.replace(/\s/g, '_')}_Resume.pdf`);

    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("There was an error generating the PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [resumeData]);

  if (!resumeData) {
      return (
        <div className="flex items-center justify-center min-h-screen">
            <Loader className="w-10 h-10 text-indigo-600"/>
        </div>
      );
  }

  return (
    <>
      <Header
        template={template}
        setTemplate={setTemplate}
        handleDownloadPdf={handleDownloadPdf}
        isDownloading={isDownloading}
        currentUser={user}
        onLogout={onLogout}
        onSave={handleSave}
        isSaving={isSaving}
        onNavigateToDashboard={onNavigateToDashboard}
        resumeName={resumeData.name}
        onResumeNameChange={handleResumeNameChange}
      />
      <main className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-64px)]">
        <div className="w-full max-w-4xl mx-auto p-4 md:p-8 overflow-y-auto h-[calc(100vh-64px)]">
          <ResumeForm
            resumeData={resumeData}
            setResumeData={setResumeData}
            updateField={updateField}
          />
        </div>
        <div className="bg-slate-300 p-4 md:p-8 flex items-start justify-center overflow-y-auto h-[calc(100vh-64px)]">
           <ResumePreview ref={resumePreviewRef} resumeData={resumeData} templateId={template} />
        </div>
      </main>
    </>
  );
}
