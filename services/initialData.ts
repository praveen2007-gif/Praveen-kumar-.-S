import type { ResumeData } from '../types';

export const initialResumeData: Omit<ResumeData, 'id' | 'name'> = {
  personalInfo: {
    name: 'Your Name',
    title: 'Your Job Title',
    email: 'youremail@example.com',
    phone: '(123) 456-7890',
    location: 'City, State',
    linkedin: 'linkedin.com/in/yourprofile',
    website: 'yourportfolio.com',
  },
  summary: 'A brief professional summary about your skills, experience, and career goals. Tailor this to the job you are applying for.',
  experience: [
    {
      id: 'exp1',
      company: 'Company Name',
      title: 'Job Title',
      startDate: 'Month YYYY',
      endDate: 'Present',
      description: '- Responsibility or achievement 1.\n- Responsibility or achievement 2.\n- Responsibility or achievement 3.',
    },
  ],
  education: [
    {
      id: 'edu1',
      institution: 'University Name',
      degree: 'Degree or Major',
      startDate: 'YYYY',
      endDate: 'YYYY',
      gpa: 'X.X',
    },
  ],
  skills: ['Skill 1', 'Skill 2', 'Skill 3', 'Skill 4', 'Skill 5'],
  projects: [
    {
      id: 'proj1',
      name: 'Project Name',
      description: 'A short description of your project, highlighting the technologies used and your role.',
      url: 'github.com/your/project',
    },
  ],
};
