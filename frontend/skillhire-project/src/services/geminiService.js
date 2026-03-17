// Gemini AI Service for profile insights and resume enhancement
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY || 'your-gemini-api-key';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

export const getProfileInsights = async (profileData) => {
  try {
    const prompt = `Analyze this profile data and provide career insights:
    Name: ${profileData.name}
    About: ${profileData.about}
    Skills: ${profileData.skills.join(', ')}
    Education: ${profileData.education.map(e => `${e.degree} in ${e.field} from ${e.school}`).join(', ')}
    Experience: ${profileData.experience.map(e => `${e.role} at ${e.company}`).join(', ')}
    Projects: ${profileData.projects.map(p => p.title).join(', ')}
    Certifications: ${profileData.certificates.map(c => c.title).join(', ')}

    Please provide:
    1. 3-4 tips to improve their profile
    2. 3-4 suitable career paths based on their background

    Format as JSON with keys: tips (array of strings), careerPaths (array of strings)`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error('Failed to get insights from Gemini');
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;

    // Try to parse JSON from the response
    try {
      return JSON.parse(text);
    } catch (parseError) {
      // If JSON parsing fails, create a structured response from the text
      const lines = text.split('\n').filter(line => line.trim());
      const tips = [];
      const careerPaths = [];

      let currentSection = '';
      lines.forEach(line => {
        if (line.toLowerCase().includes('tip') || line.toLowerCase().includes('advice')) {
          currentSection = 'tips';
        } else if (line.toLowerCase().includes('career') || line.toLowerCase().includes('path')) {
          currentSection = 'careerPaths';
        } else if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
          const content = line.trim().replace(/^[-•]\s*/, '');
          if (currentSection === 'tips' && tips.length < 4) {
            tips.push(content);
          } else if (currentSection === 'careerPaths' && careerPaths.length < 4) {
            careerPaths.push(content);
          }
        }
      });

      return {
        tips: tips.length > 0 ? tips : [
          'Add more specific details about your projects and achievements',
          'Highlight quantifiable results in your experience section',
          'Include relevant technical skills and certifications',
          'Add a compelling professional summary'
        ],
        careerPaths: careerPaths.length > 0 ? careerPaths : [
          'Software Development',
          'Data Science',
          'Product Management',
          'Technical Consulting'
        ]
      };
    }
  } catch (error) {
    console.error('Error getting profile insights:', error);
    return {
      tips: [
        'Add more specific details about your projects and achievements',
        'Highlight quantifiable results in your experience section',
        'Include relevant technical skills and certifications',
        'Add a compelling professional summary'
      ],
      careerPaths: [
        'Software Development',
        'Data Science',
        'Product Management',
        'Technical Consulting'
      ]
    };
  }
};

export const enhanceResumeSummary = async (summary) => {
  try {
    const prompt = `Enhance this professional summary to make it more compelling and impactful. Keep it concise but powerful:

Original: ${summary}

Enhanced version:`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error('Failed to enhance summary');
    }

    const data = await response.json();
    const enhancedText = data.candidates[0].content.parts[0].text.trim();

    return enhancedText || summary;
  } catch (error) {
    console.error('Error enhancing resume summary:', error);
    return summary; // Return original if enhancement fails
  }
};

export const enhanceResumeSection = async (sectionName, content) => {
  try {
    const prompt = `Enhance this ${sectionName} section to make it more professional and impactful. Use action verbs, quantify achievements where possible, and make it concise:

Original: ${content}

Enhanced version:`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error('Failed to enhance section');
    }

    const data = await response.json();
    const enhancedText = data.candidates[0].content.parts[0].text.trim();

    return enhancedText || content;
  } catch (error) {
    console.error('Error enhancing resume section:', error);
    return content; // Return original if enhancement fails
  }
};
