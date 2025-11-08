
import React from 'react';
import type { ResumeData } from '../../types';

interface TemplateProps {
  data: ResumeData;
}

const BulletPoints: React.FC<{ text: string }> = ({ text }) => {
    return (
        <ul className="list-disc pl-4 space-y-1.5 text-sm">
            {text.split('\n').map((line, index) => (
                line.trim() && <li key={index}>{line.replace(/^- /, '')}</li>
            ))}
        </ul>
    );
};

export const ModernTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { personalInfo, summary, experience, education, skills, projects } = data;

  const SidebarSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-white uppercase tracking-wider mb-2">{title}</h2>
      {children}
    </div>
  );

  const MainSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 uppercase tracking-wider border-b-2 border-slate-300 pb-1 mb-4">{title}</h2>
        {children}
    </div>
  );

  return (
    <div className="flex h-full font-sans">
      {/* Sidebar */}
      <aside className="w-1/3 bg-slate-800 text-white p-6">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white leading-tight">{personalInfo.name}</h1>
            <p className="text-md text-slate-300 mt-1">{personalInfo.title}</p>
        </div>

        <SidebarSection title="Contact">
          <ul className="space-y-2 text-sm text-slate-300">
            {personalInfo.email && <li><span className="font-semibold">E:</span> {personalInfo.email}</li>}
            {personalInfo.phone && <li><span className="font-semibold">P:</span> {personalInfo.phone}</li>}
            {personalInfo.location && <li><span className="font-semibold">A:</span> {personalInfo.location}</li>}
            {personalInfo.linkedin && <li><a href={`https://${personalInfo.linkedin}`} className="hover:text-white">LinkedIn</a></li>}
            {personalInfo.website && <li><a href={`https://${personalInfo.website}`} className="hover:text-white">Portfolio</a></li>}
          </ul>
        </SidebarSection>
        
        <SidebarSection title="Skills">
          <ul className="space-y-1 text-sm text-slate-300">
            {skills.map(skill => <li key={skill}>{skill}</li>)}
          </ul>
        </SidebarSection>

        <SidebarSection title="Education">
          {education.map(edu => (
            <div key={edu.id} className="mb-3">
              <h3 className="font-semibold text-sm">{edu.degree}</h3>
              <p className="text-xs text-slate-300">{edu.institution}</p>
              <p className="text-xs text-slate-400">{edu.startDate} - {edu.endDate}</p>
            </div>
          ))}
        </SidebarSection>
      </aside>

      {/* Main Content */}
      <main className="w-2/3 bg-white p-8 text-slate-700 overflow-y-auto">
        <MainSection title="Summary">
          <p className="text-sm leading-relaxed">{summary}</p>
        </MainSection>

        <MainSection title="Experience">
          {experience.map(exp => (
            <div key={exp.id} className="mb-5">
              <div className="flex justify-between items-baseline">
                <h3 className="text-lg font-semibold">{exp.title}</h3>
                <p className="text-sm text-slate-500">{exp.startDate} - {exp.endDate}</p>
              </div>
              <h4 className="text-md font-medium text-slate-600 mb-2">{exp.company}</h4>
              <BulletPoints text={exp.description} />
            </div>
          ))}
        </MainSection>

        <MainSection title="Projects">
          {projects.map(proj => (
            <div key={proj.id} className="mb-4">
              <div className="flex items-baseline gap-2">
                <h3 className="text-lg font-semibold">{proj.name}</h3>
                {proj.url && <a href={`https://${proj.url}`} className="text-sm text-indigo-600 hover:underline truncate">{proj.url}</a>}
              </div>
              <p className="text-sm leading-relaxed">{proj.description}</p>
            </div>
          ))}
        </MainSection>
      </main>
    </div>
  );
};
