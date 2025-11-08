
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // A non-blocking error, as the key might be injected at runtime.
  console.warn("API_KEY environment variable not set.");
}

// We create the instance inside the functions to ensure the most recent API key is used
// if it's managed externally (e.g., via window.aistudio).

const getAIClient = () => new GoogleGenAI({ apiKey: API_KEY! });

export const generateJobDescription = async (jobTitle: string, company: string): Promise<string> => {
  if (!API_KEY) return "API Key not configured. Please set the API_KEY environment variable.";
  try {
    const ai = getAIClient();
    const prompt = `Generate a concise, professional job description for a ${jobTitle} at ${company}. Focus on key responsibilities and achievements. Use bullet points starting with '-'. Provide 3-4 bullet points.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      // FIX: The prompt should be in the `contents` property.
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating job description:", error);
    return "Error generating content. Please check your API key and try again.";
  }
};

export const proofreadText = async (text: string): Promise<string> => {
  if (!API_KEY) return text;
  try {
    const ai = getAIClient();
    const prompt = `Proofread and enhance the following text for a resume, improving clarity, grammar, and impact while maintaining its original meaning. Return only the improved text:\n\n---\n\n${text}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      // FIX: The prompt should be in the `contents` property.
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error proofreading text:", error);
    return text; // Return original text on error
  }
};

export const suggestSkills = async (jobTitle: string): Promise<string[]> => {
    if (!API_KEY) return [];
    try {
        const ai = getAIClient();
        const prompt = `List the top 10 most relevant technical and soft skills for a ${jobTitle}. Return the list as a simple comma-separated string. For example: "Skill 1, Skill 2, Skill 3"`;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          // FIX: The prompt should be in the `contents` property.
          contents: prompt,
        });

        const skillsText = response.text;
        return skillsText.split(',').map(skill => skill.trim()).filter(skill => skill);
    } catch (error) {
        console.error("Error suggesting skills:", error);
        return [];
    }
};
