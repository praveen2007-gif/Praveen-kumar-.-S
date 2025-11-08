
import React, { forwardRef } from 'react';
import type { ResumeData, TemplateId } from '../types';
import { ClassicTemplate } from './templates/ClassicTemplate';
import { ModernTemplate } from './templates/ModernTemplate';

interface ResumePreviewProps {
  resumeData: ResumeData;
  templateId: TemplateId;
}

export const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ resumeData, templateId }, ref) => {
    const renderTemplate = () => {
      switch (templateId) {
        case 'classic':
          return <ClassicTemplate data={resumeData} />;
        case 'modern':
          return <ModernTemplate data={resumeData} />;
        default:
          return <ClassicTemplate data={resumeData} />;
      }
    };
    
    return (
      <div
        ref={ref}
        className="w-[8.5in] h-[11in] bg-white text-black shadow-lg overflow-hidden transform scale-[0.8] sm:scale-[0.6] md:scale-[0.8] lg:scale-[0.6] xl:scale-[0.8] origin-top"
      >
        {renderTemplate()}
      </div>
    );
  }
);
