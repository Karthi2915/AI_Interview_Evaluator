'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Upload, PenTool, BarChart3, ArrowRight, CheckCircle } from 'lucide-react';
import ResumeUploader from './(interview)/interview/ResumeUploader';

export default function HomePage() {
  const [uploadMethod, setUploadMethod] = useState(null); // null, 'manual' or 'resume'
  const [generatedQuestions, setGeneratedQuestions] = useState(null);
  const router = useRouter();

  const handleQuestionsGenerated = (questions) => {
    setGeneratedQuestions(questions);
    // Store questions in localStorage for use in interview
    localStorage.setItem('interviewQuestions', JSON.stringify(questions));
    localStorage.setItem('questionSource', 'resume');
  };

  const handleManualEntry = () => {
    // Clear any existing questions and set source
    localStorage.removeItem('interviewQuestions');
    localStorage.setItem('questionSource', 'manual');
    // Navigate to interview setup page
    router.push('/interview');
  };

  const handleResumeSelection = () => {
    setUploadMethod('resume');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Interview Evaluator</h1>
            <Link 
              href="/dashboard"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              <BarChart3 className="h-5 w-5" />
              View Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Section */}
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Master Your Interview Skills
          </h1>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed">
            Practice with AI-powered interview simulation, get personalized questions based on your resume, 
            and receive detailed performance analytics to improve your interview confidence.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              <span>AI-Generated Questions</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              <span>Real-time Feedback</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              <span>Performance Analytics</span>
            </div>
          </div>
        </div>

        {/* Method Selection */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-3xl font-semibold text-center text-gray-900 mb-12">
            Choose Your Interview Style
          </h2>
          
          {/* Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Resume Upload Option */}
            <div
              className={`relative p-8 border-2 rounded-2xl cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                uploadMethod === 'resume' 
                  ? 'border-blue-500 bg-blue-50 shadow-lg' 
                  : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
              }`}
              onClick={handleResumeSelection}
            >
              <div className="text-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                  uploadMethod === 'resume' ? 'bg-blue-500' : 'bg-gray-100'
                }`}>
                  <Upload className={`h-10 w-10 ${
                    uploadMethod === 'resume' ? 'text-white' : 'text-gray-600'
                  }`} />
                </div>
                <h3 className="text-2xl font-semibold mb-4 text-gray-900">
                  Upload Resume
                </h3>
                <p className="text-gray-600 mb-6 text-base leading-relaxed">
                  Upload your PDF resume and let our AI generate personalized interview questions 
                  based on your experience, skills, and background.
                </p>
                <div className="space-y-3 text-sm text-gray-500">
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Personalized questions</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Skills-based assessment</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Experience-focused</span>
                  </div>
                </div>
              </div>
              {uploadMethod === 'resume' && (
                <div className="absolute top-4 right-4">
                  <CheckCircle className="h-6 w-6 text-blue-500" />
                </div>
              )}
            </div>
            
            {/* Manual Entry Option */}
            <div
              className={`relative p-8 border-2 rounded-2xl cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                uploadMethod === 'manual' 
                  ? 'border-blue-500 bg-blue-50 shadow-lg' 
                  : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
              }`}
              onClick={() => setUploadMethod('manual')}
            >
              <div className="text-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                  uploadMethod === 'manual' ? 'bg-blue-500' : 'bg-gray-100'
                }`}>
                  <PenTool className={`h-10 w-10 ${
                    uploadMethod === 'manual' ? 'text-white' : 'text-gray-600'
                  }`} />
                </div>
                <h3 className="text-2xl font-semibold mb-4 text-gray-900">
                  Manual Setup
                </h3>
                <p className="text-gray-600 mb-6 text-base leading-relaxed">
                  Set up your interview manually by choosing from our curated question bank 
                  or entering your own custom interview questions.
                </p>
                <div className="space-y-3 text-sm text-gray-500">
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Custom questions</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Question bank access</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>Full control</span>
                  </div>
                </div>
              </div>
              {uploadMethod === 'manual' && (
                <div className="absolute top-4 right-4">
                  <CheckCircle className="h-6 w-6 text-blue-500" />
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Content Based on Selection */}
          {uploadMethod && (
            <div className="border-t border-gray-100 pt-8">
              {uploadMethod === 'resume' && (
                <div>
                  <h3 className="text-2xl font-semibold mb-8 text-center text-gray-900">
                    Upload Your Resume
                  </h3>
                  <ResumeUploader onQuestionsGenerated={handleQuestionsGenerated} />
                  
                  {generatedQuestions && (
                    <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-2xl">
                      <div className="flex items-center gap-3 mb-4">
                        <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                        <h4 className="text-xl font-semibold text-green-800">
                          Questions Generated Successfully!
                        </h4>
                      </div>
                      <p className="text-green-700 mb-6 text-lg">
                        We've created {generatedQuestions.length} personalized interview questions based on your resume.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <button
                          onClick={() => router.push('/interview')}
                          className="flex-1 bg-green-600 text-white px-8 py-4 rounded-xl hover:bg-green-700 transition-colors text-center font-semibold flex items-center justify-center gap-2 text-lg"
                        >
                          Start Interview
                          <ArrowRight className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => {
                            setGeneratedQuestions(null);
                            localStorage.removeItem('interviewQuestions');
                          }}
                          className="px-8 py-4 border-2 border-green-600 text-green-600 rounded-xl hover:bg-green-50 transition-colors font-semibold"
                        >
                          Upload Different Resume
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {uploadMethod === 'manual' && (
                <div className="text-center">
                  <h3 className="text-2xl font-semibold mb-6 text-gray-900">
                    Ready to Set Up Your Interview
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-2xl mx-auto text-lg leading-relaxed">
                    You'll be able to choose from our curated question bank or enter your own custom questions 
                    to create the perfect interview practice session.
                  </p>
                  <button
                    onClick={handleManualEntry}
                    className="inline-flex items-center gap-3 bg-blue-600 text-white px-10 py-4 rounded-xl hover:bg-blue-700 transition-colors font-semibold text-lg shadow-lg"
                  >
                    Set Up Questions
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}