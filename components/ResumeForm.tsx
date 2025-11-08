
import React, { useState } from 'react';
import type { ResumeData, Experience, Education, Project } from '../types';
import { PlusIcon, TrashIcon, SparklesIcon } from './ui/Icons';
import { Loader } from './ui/Loader';
import { generateJobDescription, proofreadText, suggestSkills } from '../services/geminiService';

interface ResumeFormProps {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
  updateField: <T extends keyof ResumeData>(
    section: T,
    field: keyof ResumeData[T],
    value: string
  ) => void;
}

// Helper components are moved outside the main component to prevent re-creation on every render.
// This fixes the issue where input fields would lose focus on every key press.
const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
      <h2 className="text-xl font-bold mb-4 text-slate-700 border-b pb-2">{title}</h2>
      {children}
    </div>
);

const InputField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string, name?:string }> = ({ label, ...props }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
      <input type="text" {...props} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
    </div>
);
  
const TextareaField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; placeholder?: string, rows?: number, name?:string }> = ({ label, ...props }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
      <textarea {...props} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
    </div>
);

const AIGenerateButton: React.FC<{ onClick: () => void, isLoading: boolean, text?: string }> = ({ onClick, isLoading, text = 'Generate with AI' }) => (
    <button type="button" onClick={onClick} disabled={isLoading} className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400">
      {isLoading ? <Loader className="w-4 h-4" /> : <SparklesIcon className="w-4 h-4" />}
      <span>{isLoading ? 'Generating...' : text}</span>
    </button>
);


export const ResumeForm: React.FC<ResumeFormProps> = ({ resumeData, setResumeData, updateField }) => {
  const { personalInfo, summary, experience, education, skills, projects } = resumeData;
  
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});

  const handleGenerateDescription = async (expId: string) => {
    const exp = experience.find(e => e.id === expId);
    if (!exp) return;

    setLoadingStates(prev => ({ ...prev, [`desc-${expId}`]: true }));
    const newDescription = await generateJobDescription(exp.title, exp.company);
    handleExperienceChange(expId, 'description', newDescription);
    setLoadingStates(prev => ({ ...prev, [`desc-${expId}`]: false }));
  };
  
  const handleProofread = async (section: 'summary' | 'experience' | 'project', id?: string) => {
      let originalText = '';
      if(section === 'summary') originalText = summary;
      if(section === 'experience' && id) originalText = experience.find(e => e.id === id)?.description || '';
      if(section === 'project' && id) originalText = projects.find(p => p.id === id)?.description || '';

      if(!originalText) return;

      setLoadingStates(prev => ({ ...prev, [`proof-${section}-${id || 'summary'}`]: true }));
      const proofread = await proofreadText(originalText);

      if (section === 'summary') {
          setResumeData(prev => ({ ...prev, summary: proofread }));
      } else if (section === 'experience' && id) {
          handleExperienceChange(id, 'description', proofread);
      } else if (section === 'project' && id) {
          handleProjectChange(id, 'description', proofread);
      }
      setLoadingStates(prev => ({ ...prev, [`proof-${section}-${id || 'summary'}`]: false }));
  };

  const handleSuggestSkills = async () => {
    const jobTitle = resumeData.personalInfo.title;
    if(!jobTitle) return;

    setLoadingStates(prev => ({ ...prev, 'skills': true }));
    const suggested = await suggestSkills(jobTitle);
    if(suggested.length > 0){
        setResumeData(prev => ({...prev, skills: [...new Set([...prev.skills, ...suggested])]}));
    }
    setLoadingStates(prev => ({ ...prev, 'skills': false }));
  };

  const handleExperienceChange = (id: string, field: keyof Experience, value: string) => {
    setResumeData(prev => ({
        ...prev,
        experience: prev.experience.map(exp => exp.id === id ? { ...exp, [field]: value } : exp)
    }));
  };

  // FIX: Added a dedicated, type-safe handler for education items.
  const handleEducationChange = (id: string, field: keyof Education, value: string) => {
    setResumeData(prev => ({
        ...prev,
        education: prev.education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu)
    }));
  };

  const handleProjectChange = (id: string, field: keyof Project, value: string) => {
    setResumeData(prev => ({
        ...prev,
        projects: prev.projects.map(p => p.id === id ? { ...p, [field]: value } : p)
    }));
  };

  const addListItem = (section: 'experience' | 'education' | 'projects') => {
    const newItem = { id: crypto.randomUUID() };
    if (section === 'experience') {
      setResumeData(prev => ({...prev, experience: [...prev.experience, {...newItem, company: '', title: '', startDate: '', endDate: '', description: ''}]}))
    } else if (section === 'education') {
      setResumeData(prev => ({...prev, education: [...prev.education, {...newItem, institution: '', degree: '', startDate: '', endDate: '', gpa: ''}]}))
    } else if (section === 'projects') {
      setResumeData(prev => ({...prev, projects: [...prev.projects, {...newItem, name: '', description: '', url: ''}]}))
    }
  };

  const removeListItem = (section: 'experience' | 'education' | 'projects', id: string) => {
    setResumeData(prev => ({...prev, [section]: prev[section].filter((item: any) => item.id !== id) }));
  };

  const handleSkillsChange = (newSkills: string) => {
    setResumeData(prev => ({ ...prev, skills: newSkills.split(',').map(s => s.trim()) }));
  }

  return (
    <form>
      <FormSection title="Personal Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          <InputField label="Full Name" value={personalInfo.name} onChange={(e) => updateField('personalInfo', 'name', e.target.value)} />
          <InputField label="Job Title" value={personalInfo.title} onChange={(e) => updateField('personalInfo', 'title', e.target.value)} />
          <InputField label="Email" value={personalInfo.email} onChange={(e) => updateField('personalInfo', 'email', e.target.value)} />
          <InputField label="Phone" value={personalInfo.phone} onChange={(e) => updateField('personalInfo', 'phone', e.target.value)} />
          <InputField label="Location" value={personalInfo.location} onChange={(e) => updateField('personalInfo', 'location', e.target.value)} />
          <InputField label="LinkedIn" value={personalInfo.linkedin} onChange={(e) => updateField('personalInfo', 'linkedin', e.target.value)} />
        </div>
        <InputField label="Website/Portfolio" value={personalInfo.website} onChange={(e) => updateField('personalInfo', 'website', e.target.value)} />
      </FormSection>

      <FormSection title="Summary">
        <TextareaField label="Professional Summary" value={summary} onChange={(e) => setResumeData({...resumeData, summary: e.target.value})} rows={5} />
         <AIGenerateButton onClick={() => handleProofread('summary')} isLoading={loadingStates['proof-summary-summary']} text="Proofread with AI" />
      </FormSection>

      <FormSection title="Work Experience">
        {experience.map((exp) => (
          <div key={exp.id} className="p-4 border rounded-md mb-4 relative">
             <button type="button" onClick={() => removeListItem('experience', exp.id)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              {/* FIX: Replaced handleListChange with type-safe handleExperienceChange */}
              <InputField label="Company" value={exp.company} onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)} />
              <InputField label="Job Title" value={exp.title} onChange={(e) => handleExperienceChange(exp.id, 'title', e.target.value)} />
              <InputField label="Start Date" value={exp.startDate} onChange={(e) => handleExperienceChange(exp.id, 'startDate', e.target.value)} />
              <InputField label="End Date" value={exp.endDate} onChange={(e) => handleExperienceChange(exp.id, 'endDate', e.target.value)} />
            </div>
            <TextareaField label="Description" value={exp.description} onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)} rows={5} />
            <div className="flex gap-2">
                <AIGenerateButton onClick={() => handleGenerateDescription(exp.id)} isLoading={loadingStates[`desc-${exp.id}`]} />
                <AIGenerateButton onClick={() => handleProofread('experience', exp.id)} isLoading={loadingStates[`proof-experience-${exp.id}`]} text="Proofread" />
            </div>
          </div>
        ))}
        <button type="button" onClick={() => addListItem('experience')} className="mt-2 flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800">
            <PlusIcon className="w-5 h-5" /> Add Experience
        </button>
      </FormSection>

      <FormSection title="Education">
        {education.map((edu) => (
          <div key={edu.id} className="p-4 border rounded-md mb-4 relative">
            <button type="button" onClick={() => removeListItem('education', edu.id)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              {/* FIX: Replaced handleListChange with new type-safe handleEducationChange */}
              <InputField label="Institution" value={edu.institution} onChange={(e) => handleEducationChange(edu.id, 'institution', e.target.value)} />
              <InputField label="Degree" value={edu.degree} onChange={(e) => handleEducationChange(edu.id, 'degree', e.target.value)} />
              <InputField label="Start Date" value={edu.startDate} onChange={(e) => handleEducationChange(edu.id, 'startDate', e.target.value)} />
              <InputField label="End Date" value={edu.endDate} onChange={(e) => handleEducationChange(edu.id, 'endDate', e.target.value)} />
              <InputField label="GPA" value={edu.gpa} onChange={(e) => handleEducationChange(edu.id, 'gpa', e.target.value)} />
            </div>
          </div>
        ))}
        <button type="button" onClick={() => addListItem('education')} className="mt-2 flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800">
             <PlusIcon className="w-5 h-5" /> Add Education
        </button>
      </FormSection>
      
       <FormSection title="Skills">
        <TextareaField label="Skills (comma-separated)" value={skills.join(', ')} onChange={(e) => handleSkillsChange(e.target.value)} rows={3} />
        <AIGenerateButton onClick={handleSuggestSkills} isLoading={loadingStates['skills']} text="Suggest Skills based on Job Title"/>
      </FormSection>

      <FormSection title="Projects">
        {projects.map((proj) => (
          <div key={proj.id} className="p-4 border rounded-md mb-4 relative">
             <button type="button" onClick={() => removeListItem('projects', proj.id)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
            {/* FIX: Replaced handleListChange with type-safe handleProjectChange */}
            <InputField label="Project Name" value={proj.name} onChange={(e) => handleProjectChange(proj.id, 'name', e.target.value)} />
            <InputField label="Project URL" value={proj.url} onChange={(e) => handleProjectChange(proj.id, 'url', e.target.value)} />
            <TextareaField label="Description" value={proj.description} onChange={(e) => handleProjectChange(proj.id, 'description', e.target.value)} rows={3} />
            <AIGenerateButton onClick={() => handleProofread('project', proj.id)} isLoading={loadingStates[`proof-project-${proj.id}`]} text="Proofread" />
          </div>
        ))}
        <button type="button" onClick={() => addListItem('projects')} className="mt-2 flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800">
            <PlusIcon className="w-5 h-5" /> Add Project
        </button>
      </FormSection>
    </form>
  );
};
