
import React from 'react';
import type { ResumeData } from '../../types';

interface TemplateProps {
  data: ResumeData;
}

const Section: React.FC<{ title: string; children: React.ReactNode, className?: string }> = ({ title, children, className }) => (
    <div className={`mb-4 ${className}`}>
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-800 border-b-2 border-gray-300 pb-1 mb-2">{title}</h2>
        {children}
    </div>
);

const BulletPoints: React.FC<{ text: string }> = ({ text }) => {
    return (
        <ul className="list-disc list-inside space-y-1">
            {text.split('\n').map((line, index) => (
                line.trim() && <li key={index} className="text-xs">{line.replace(/^- /, '')}</li>
            ))}
        </ul>
    );
};

export const ClassicTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { personalInfo, summary, experience, education, skills, projects } = data;

  return (
    <div className="p-8 bg-white font-serif text-gray-800">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-bold">{personalInfo.name}</h1>
        <p className="text-lg font-medium text-gray-600">{personalInfo.title}</p>
        <div className="flex justify-center gap-x-4 text-xs mt-2 text-gray-500">
          <span>{personalInfo.email}</span>
          <span>|</span>
          <span>{personalInfo.phone}</span>
          <span>|</span>
          <span>{personalInfo.location}</span>
        </div>
        <div className="flex justify-center gap-x-4 text-xs mt-1 text-blue-600">
            {personalInfo.linkedin && <a href={`https://${personalInfo.linkedin}`} target="_blank" rel="noopener noreferrer">{personalInfo.linkedin}</a>}
            {personalInfo.website && personalInfo.linkedin && <span>|</span>}
            {personalInfo.website && <a href={`https://${personalInfo.website}`} target="_blank" rel="noopener noreferrer">{personalInfo.website}</a>}
        </div>
      </header>

      <main>
        <Section title="Summary">
          <p className="text-xs">{summary}</p>
        </Section>

        <Section title="Experience">
          {experience.map(exp => (
            <div key={exp.id} className="mb-3">
              <div className="flex justify-between items-baseline">
                <h3 className="text-sm font-bold">{exp.title}</h3>
                <p className="text-xs font-mono">{exp.startDate} - {exp.endDate}</p>
              </div>
              <p className="text-xs italic text-gray-600 mb-1">{exp.company}</p>
              <BulletPoints text={exp.description} />
            </div>
          ))}
        </Section>
        
        <Section title="Skills">
            <p className="text-xs">{skills.join(' · ')}</p>
        </Section>

        <Section title="Projects">
          {projects.map(proj => (
            <div key={proj.id} className="mb-3">
               <div className="flex items-baseline gap-2">
                 <h3 className="text-sm font-bold">{proj.name}</h3>
                 {proj.url && <a href={`https://${proj.url}`} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 truncate">{proj.url}</a>}
               </div>
              <p className="text-xs">{proj.description}</p>
            </div>
          ))}
        </Section>
        
        <Section title="Education">
          {education.map(edu => (
            <div key={edu.id} className="mb-2">
               <div className="flex justify-between items-baseline">
                <h3 className="text-sm font-bold">{edu.institution}</h3>
                <p className="text-xs font-mono">{edu.startDate} - {edu.endDate}</p>
              </div>
              <p className="text-xs italic text-gray-600">{edu.degree}{edu.gpa && `, GPA: ${edu.gpa}`}</p>
            </div>
          ))}
        </Section>

      </main>
    </div>
  );
};
