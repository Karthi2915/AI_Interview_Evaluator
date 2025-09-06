'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Upload, PenTool, BarChart3, ArrowRight, CheckCircle } from 'lucide-react';
import ResumeUploader from './(interview)/interview/ResumeUploader';

export default function HomePage() {
  const [uploadMethod, setUploadMethod] = useState('manual'); // 'manual' or 'resume'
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 overflow-auto">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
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

      {/* Scrollable Content Container */}
      <div className="overflow-y-auto">
        <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Hero Section */}
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Master Your Interview Skills
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Practice with AI-powered interview simulation, get personalized questions based on your resume, 
              and receive detailed performance analytics to improve your interview confidence.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 text-sm text-gray-500">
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
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
            <h2 className="text-2xl md:text-3xl font-semibold text-center text-gray-900 mb-8">
              Choose Your Interview Style
            </h2>
            
            {/* Selection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8">
              {/* Resume Upload Option */}
              <button
                className={`relative p-6 md:p-8 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 text-left w-full ${
                  uploadMethod === 'resume' 
                    ? 'border-blue-500 bg-blue-50 shadow-lg' 
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
                onClick={handleResumeSelection}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    uploadMethod === 'resume' ? 'bg-blue-500' : 'bg-gray-100'
                  }`}>
                    <Upload className={`h-8 w-8 ${
                      uploadMethod === 'resume' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-gray-900">
                    Upload Resume
                  </h3>
                  <p className="text-gray-600 mb-4 text-sm md:text-base">
                    Upload your PDF resume and let our AI generate personalized interview questions 
                    based on your experience, skills, and background.
                  </p>
                  <div className="space-y-2 text-sm text-gray-500">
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
              </button>
              
              {/* Manual Entry Option */}
              <button
                className={`relative p-6 md:p-8 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 text-left w-full ${
                  uploadMethod === 'manual' 
                    ? 'border-blue-500 bg-blue-50 shadow-lg' 
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
                onClick={handleManualEntry}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    uploadMethod === 'manual' ? 'bg-blue-500' : 'bg-gray-100'
                  }`}>
                    <PenTool className={`h-8 w-8 ${
                      uploadMethod === 'manual' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-gray-900">
                    Manual Setup
                  </h3>
                  <p className="text-gray-600 mb-4 text-sm md:text-base">
                    Set up your interview manually by choosing from our curated question bank 
                    or entering your own custom interview questions.
                  </p>
                  <div className="space-y-2 text-sm text-gray-500">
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
              </button>
            </div>

            {/* Dynamic Content Based on Selection */}
            <div className="border-t pt-8">
              {uploadMethod === 'resume' && (
                <div>
                  <h3 className="text-xl font-semibold mb-6 text-center text-gray-900">
                    Upload Your Resume
                  </h3>
                  <ResumeUploader onQuestionsGenerated={handleQuestionsGenerated} />
                  
                  {generatedQuestions && (
                    <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-3 mb-4">
                        <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                        <h4 className="text-lg font-semibold text-green-800">
                          Questions Generated Successfully!
                        </h4>
                      </div>
                      <p className="text-green-700 mb-4">
                        We've created {generatedQuestions.length} personalized interview questions based on your resume.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          onClick={() => router.push('/interview')}
                          className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors text-center font-medium flex items-center justify-center gap-2"
                        >
                          Start Interview
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setGeneratedQuestions(null);
                            localStorage.removeItem('interviewQuestions');
                          }}
                          className="px-6 py-3 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors"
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
                  <h3 className="text-xl font-semibold mb-4 text-gray-900">
                    Ready to Set Up Your Interview
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                    You'll be able to choose from our curated question bank or enter your own custom questions 
                    to create the perfect interview practice session.
                  </p>
                  <button
                    onClick={handleManualEntry}
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
                  >
                    Set Up Questions
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Features Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="text-center p-6 bg-white rounded-xl shadow-md">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Smart Question Generation</h3>
              <p className="text-gray-600">
                AI analyzes your resume to create relevant, personalized interview questions that match your experience.
              </p>
            </div>
            
            <div className="text-center p-6 bg-white rounded-xl shadow-md">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Performance Analytics</h3>
              <p className="text-gray-600">
                Get detailed insights with score breakdowns, skill assessments, and personalized improvement recommendations.
              </p>
            </div>
            
            <div className="text-center p-6 bg-white rounded-xl shadow-md">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <PenTool className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Flexible Practice</h3>
              <p className="text-gray-600">
                Choose between AI-generated questions from your resume or create custom interview scenarios.
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
            <h2 className="text-2xl font-semibold mb-4">
              Ready to Ace Your Next Interview?
            </h2>
            <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
              Join thousands of professionals who have improved their interview skills with our AI-powered platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => router.push('/interview')}
                className="bg-white text-blue-600 px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors font-medium"
              >
                Start Practicing Now
              </button>
              <Link 
                href="/dashboard"
                className="border border-white text-white px-8 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-colors font-medium"
              >
                View Sample Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}