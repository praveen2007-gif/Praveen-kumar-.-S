
import { useState } from 'react';
import type { ResumeData } from '../types';

// FIX: Added id and name to match ResumeData type
const initialResumeData: ResumeData = {
  id: 'd272d92c-55b5-4302-b25a-49a31481e1f1',
  name: 'Sample Resume',
  personalInfo: {
    name: 'Alex Doe',
    title: 'Senior Frontend Developer',
    email: 'alex.doe@email.com',
    phone: '(123) 456-7890',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexdoe',
    website: 'alexdoe.dev',
  },
  summary: 'Innovative Senior Frontend Developer with 8+ years of experience building and maintaining responsive and scalable web applications. Proficient in React, TypeScript, and modern JavaScript frameworks. Passionate about creating intuitive user interfaces and seamless user experiences.',
  experience: [
    {
      id: 'exp1',
      company: 'Tech Solutions Inc.',
      title: 'Senior Frontend Developer',
      startDate: 'Jan 2020',
      endDate: 'Present',
      description: '- Led the development of a new customer-facing dashboard using React and TypeScript, resulting in a 20% increase in user engagement.\n- Mentored junior developers and conducted code reviews to ensure high-quality code and adherence to best practices.\n- Collaborated with UX/UI designers to translate wireframes and mockups into functional, pixel-perfect user interfaces.',
    },
    {
      id: 'exp2',
      company: 'Web Innovators',
      title: 'Frontend Developer',
      startDate: 'Jun 2016',
      endDate: 'Dec 2019',
      description: '- Developed and maintained client websites using HTML, CSS, and JavaScript (ES6+).\n- Implemented responsive designs to ensure optimal viewing on various devices.\n- Worked with the backend team to integrate RESTful APIs.',
    },
  ],
  education: [
    {
      id: 'edu1',
      institution: 'State University',
      degree: 'B.S. in Computer Science',
      startDate: '2012',
      endDate: '2016',
      gpa: '3.8',
    },
  ],
  skills: ['React', 'TypeScript', 'JavaScript (ES6+)', 'Node.js', 'Next.js', 'Tailwind CSS', 'GraphQL', 'Webpack', 'Figma', 'Agile Methodologies'],
  projects: [
    {
      id: 'proj1',
      name: 'E-commerce Platform',
      description: 'A full-stack e-commerce site built with Next.js, Stripe for payments, and GraphQL for data fetching.',
      url: 'github.com/alexdoe/ecommerce',
    },
  ],
};

export const useResumeData = () => {
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);

  const updateField = <T extends keyof ResumeData>(
    section: T,
    field: keyof ResumeData[T],
    value: string
  ) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: {
        // FIX: Cast to object to resolve spread operator type error.
        // This function is only intended for object-like sections (e.g., personalInfo).
        ...(prev[section] as object),
        [field]: value,
      },
    }));
  };

  return { resumeData, setResumeData, updateField };
};
