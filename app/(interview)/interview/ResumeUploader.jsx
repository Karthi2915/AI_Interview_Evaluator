'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, Loader, CheckCircle, AlertCircle, X } from 'lucide-react';

export default function ResumeUploader({ onQuestionsGenerated }) {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedText, setParsedText] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleFileUpload = async (event) => {
    const uploadedFile = event.target.files[0];
    if (!uploadedFile) return;

    if (uploadedFile.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    if (uploadedFile.size > 5 * 1024 * 1024) { // 5MB limit
      setError('File size must be less than 5MB');
      return;
    }

    setFile(uploadedFile);
    setError('');
    setIsProcessing(true);

    try {
      // Parse PDF text
      const text = await parsePDFText(uploadedFile);
      setParsedText(text);
      
      // Generate questions from resume text
      const questions = await generateQuestionsFromResume(text);
      
      // Store questions in localStorage
      localStorage.setItem('interviewQuestions', JSON.stringify(questions));
      localStorage.setItem('questionSource', 'resume');
      
      setSuccess(true);
      
      // Call the parent callback
      if (onQuestionsGenerated) {
        onQuestionsGenerated(questions);
      }
      
    } catch (error) {
      console.error('Error processing resume:', error);
      setError('Failed to process resume. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const parsePDFText = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async function(event) {
        try {
          // Simple PDF text extraction - in production, use a proper PDF parser
          const arrayBuffer = event.target.result;
          const uint8Array = new Uint8Array(arrayBuffer);
          
          // Convert to string and extract text between common PDF markers
          let text = '';
          for (let i = 0; i < uint8Array.length; i++) {
            if (uint8Array[i] >= 32 && uint8Array[i] <= 126) {
              text += String.fromCharCode(uint8Array[i]);
            } else if (uint8Array[i] === 10 || uint8Array[i] === 13) {
              text += ' ';
            }
          }
          
          // Clean up the extracted text
          text = text
            .replace(/[^\w\s@.-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          
          if (text.length < 100) {
            throw new Error('Could not extract sufficient text from PDF');
          }
          
          resolve(text);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  };

  const generateQuestionsFromResume = async (text) => {
    // Simulate AI question generation - replace with actual AI API call
    const keywords = extractKeywords(text);
    const experience = extractExperience(text);
    const skills = extractSkills(text);
    
    const questionTemplates = [
      `Tell me about your experience with ${skills[0] || 'your main technical skill'}.`,
      `How did you handle challenges in your role at ${experience[0] || 'your previous company'}?`,
      `Describe a project where you used ${skills[1] || 'your technical skills'}.`,
      `What interests you about ${keywords[0] || 'this field'}?`,
      `How do you stay updated with ${skills[2] || 'industry trends'}?`,
      `Tell me about a time you had to learn something new quickly.`,
      `Describe your leadership experience.`,
      `How do you handle working in a team?`,
      `What's your approach to problem-solving?`,
      `Where do you see yourself in 5 years?`
    ];
    
    return questionTemplates.slice(0, 8).map((question, index) => ({
      id: index + 1,
      question: question,
      category: getQuestionCategory(question),
      difficulty: 'medium'
    }));
  };

  const extractKeywords = (text) => {
    const commonKeywords = [
      'javascript', 'python', 'react', 'node', 'aws', 'docker', 'kubernetes',
      'management', 'leadership', 'analysis', 'development', 'engineering',
      'marketing', 'sales', 'design', 'data', 'machine learning', 'ai'
    ];
    
    const foundKeywords = commonKeywords.filter(keyword => 
      text.toLowerCase().includes(keyword)
    );
    
    return foundKeywords.length > 0 ? foundKeywords : ['technology', 'business', 'innovation'];
  };

  const extractExperience = (text) => {
    // Simple extraction of potential company names (words in caps)
    const words = text.split(' ');
    const companies = words.filter(word => 
      word.length > 2 && 
      word === word.toUpperCase() && 
      /^[A-Z]+$/.test(word)
    ).slice(0, 3);
    
    return companies.length > 0 ? companies : ['your previous company'];
  };

  const extractSkills = (text) => {
    const technicalSkills = [
      'JavaScript', 'Python', 'Java', 'React', 'Angular', 'Vue',
      'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker',
      'Kubernetes', 'Git', 'CI/CD', 'Agile', 'Scrum'
    ];
    
    const foundSkills = technicalSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
    
    return foundSkills.length > 0 ? foundSkills : ['programming', 'development', 'technology'];
  };

  const getQuestionCategory = (question) => {
    if (question.toLowerCase().includes('technical') || question.toLowerCase().includes('project')) {
      return 'Technical';
    } else if (question.toLowerCase().includes('team') || question.toLowerCase().includes('leadership')) {
      return 'Leadership';
    } else if (question.toLowerCase().includes('challenge') || question.toLowerCase().includes('problem')) {
      return 'Problem Solving';
    }
    return 'General';
  };

  const clearFile = () => {
    setFile(null);
    setError('');
    setSuccess(false);
    setParsedText('');
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="border-2 border-dashed border-blue-300 rounded-2xl p-12 text-center hover:border-blue-400 transition-colors bg-blue-50/30">
        <Upload className="mx-auto h-16 w-16 text-blue-400 mb-6" />
        <h3 className="text-2xl font-semibold mb-3 text-gray-900">Upload Your Resume</h3>
        <p className="text-gray-600 mb-8 text-lg">
          Upload your PDF resume and we'll generate personalized interview questions based on your experience
        </p>
        
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileUpload}
          className="hidden"
          id="resume-upload"
          disabled={isProcessing}
        />
        
        <label
          htmlFor="resume-upload"
          className={`bg-blue-600 text-white px-8 py-4 rounded-xl cursor-pointer hover:bg-blue-700 inline-flex items-center gap-3 transition-colors font-semibold text-lg ${
            isProcessing ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isProcessing ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              Processing Resume...
            </>
          ) : (
            <>
              <FileText className="h-5 w-5" />
              Choose PDF File
            </>
          )}
        </label>
        
        <p className="text-sm text-gray-500 mt-4">Maximum file size: 5MB</p>
      </div>

      {/* File Status */}
      {file && (
        <div className="mt-6 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <FileText className="h-8 w-8 text-blue-500 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-lg text-gray-900">{file.name}</p>
              <p className="text-gray-600">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            {success && (
              <CheckCircle className="h-8 w-8 text-green-500" />
            )}
            {!success && (
              <button
                onClick={clearFile}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-6 p-6 bg-red-50 border-2 border-red-200 rounded-2xl flex items-center gap-4">
          <AlertCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mt-6 p-6 bg-green-50 border-2 border-green-200 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
            <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
            <div>
              <p className="text-green-700 font-semibold text-lg">Resume processed successfully!</p>
              <p className="text-green-600">Interview questions generated and ready to use.</p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/interview')}
              className="bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-colors font-semibold"
            >
              Go to Interview Now
            </button>
            <button
              onClick={() => {
                setSuccess(false);
                setFile(null);
                setParsedText('');
                localStorage.removeItem('interviewQuestions');
              }}
              className="border-2 border-green-600 text-green-600 px-6 py-3 rounded-xl hover:bg-green-50 transition-colors font-semibold"
            >
              Upload Different Resume
            </button>
          </div>
        </div>
      )}
    </div>
  );
}