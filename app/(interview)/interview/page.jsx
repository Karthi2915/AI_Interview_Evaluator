'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, Edit3, Save, X } from 'lucide-react';
import { useInterview } from '../../providers/InterviewProvider';

// Assuming you have these existing components

import Interviewer from '../interview/Interview';

export default function InterviewPage() {
  const router = useRouter();
  const { 
    interviewData, 
    isInterviewActive, 
    startInterview, 
    updateQuestions,
    resetInterview 
  } = useInterview();

  const [mode, setMode] = useState('setup'); // 'setup' or 'interview'
  const [questions, setQuestions] = useState([]);
  const [candidateName, setCandidateName] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [questionSource, setQuestionSource] = useState('manual');

  // Load questions and determine source when component mounts
  useEffect(() => {
    const savedQuestions = localStorage.getItem('interviewQuestions');
    const source = localStorage.getItem('questionSource') || 'manual';
    
    setQuestionSource(source);
    
    if (savedQuestions) {
      try {
        const parsedQuestions = JSON.parse(savedQuestions);
        setQuestions(parsedQuestions);
        
        // If questions were generated from resume, auto-start interview
        if (source === 'resume' && parsedQuestions.length > 0) {
          setMode('interview');
        }
      } catch (error) {
        console.error('Error parsing saved questions:', error);
        setQuestions(getDefaultQuestions());
      }
    } else {
      // Load default questions for manual setup
      setQuestions(getDefaultQuestions());
    }
  }, []);

  const getDefaultQuestions = () => [
    {
      id: 1,
      question: "Tell me about yourself and your professional background.",
      category: "General"
    },
    {
      id: 2,
      question: "What interests you about this position?",
      category: "General"
    },
    {
      id: 3,
      question: "Describe a challenging project you've worked on recently.",
      category: "Problem Solving"
    },
    {
      id: 4,
      question: "How do you handle working under pressure?",
      category: "Behavioral"
    },
    {
      id: 5,
      question: "Where do you see yourself in 5 years?",
      category: "General"
    }
  ];

  const handleAddQuestion = () => {
    const newQuestion = {
      id: Date.now(),
      question: "New interview question",
      category: "General"
    };
    
    const updatedQuestions = [...questions, newQuestion];
    setQuestions(updatedQuestions);
    setEditingIndex(updatedQuestions.length - 1);
    setEditingText(newQuestion.question);
  };

  const handleDeleteQuestion = (index) => {
    const updatedQuestions = questions.filter((_, i) => i !== index);
    setQuestions(updatedQuestions);
    
    if (editingIndex === index) {
      setEditingIndex(null);
      setEditingText('');
    }
  };

  const handleEditQuestion = (index) => {
    setEditingIndex(index);
    setEditingText(questions[index].question);
  };

  const handleSaveEdit = () => {
    if (editingIndex !== null && editingText.trim()) {
      const updatedQuestions = [...questions];
      updatedQuestions[editingIndex] = {
        ...updatedQuestions[editingIndex],
        question: editingText.trim()
      };
      setQuestions(updatedQuestions);
    }
    setEditingIndex(null);
    setEditingText('');
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingText('');
  };

  const handleStartInterview = () => {
    if (questions.length === 0) {
      alert('Please add at least one question before starting the interview.');
      return;
    }
    
    // Update the context with current questions
    updateQuestions(questions);
    
    // Start the interview
    startInterview(questions, candidateName || 'Anonymous');
    setMode('interview');
  };

  const handleBackToSetup = () => {
    setMode('setup');
  };

  const handleNewInterview = () => {
    resetInterview();
    setMode('setup');
    setQuestions(getDefaultQuestions());
    setCandidateName('');
    setQuestionSource('manual');
    localStorage.removeItem('interviewQuestions');
    localStorage.removeItem('questionSource');
  };

  if (mode === 'interview' || isInterviewActive) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Interview Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBackToSetup}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5" />
                  <span>Back to Setup</span>
                </button>
                <div className="h-6 w-px bg-gray-300"></div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Interview in Progress
                </h1>
              </div>
              <button
                onClick={handleNewInterview}
                className="text-red-600 hover:text-red-800 font-medium"
              >
                End Interview
              </button>
            </div>
          </div>
        </div>

        {/* Interview Component */}
        <Interviewer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Home</span>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-xl font-semibold text-gray-900">
                Interview Setup
              </h1>
            </div>
            <Link
              href="/dashboard"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Source Indicator */}
        {questionSource === 'resume' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-blue-800">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="font-medium">Questions generated from your resume</span>
            </div>
            <p className="text-blue-700 text-sm mt-1">
              These questions have been personalized based on your uploaded resume. You can edit them below or add new ones.
            </p>
          </div>
        )}

        {/* Interview Setup */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            Interview Configuration
          </h2>
          
          {/* Candidate Name */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Candidate Name (Optional)
            </label>
            <input
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="Enter your name for the interview report"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Questions Section */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Interview Questions ({questions.length})
              </h3>
              <button
                onClick={handleAddQuestion}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Question
              </button>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {questions.map((q, index) => (
                <div key={q.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium text-gray-500">
                          Question {index + 1}
                        </span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          {q.category}
                        </span>
                      </div>
                      
                      {editingIndex === index ? (
                        <div className="space-y-3">
                          <textarea
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            rows={3}
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={handleSaveEdit}
                              className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
                            >
                              <Save className="h-3 w-3" />
                              Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="flex items-center gap-1 bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600 transition-colors"
                            >
                              <X className="h-3 w-3" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-800">{q.question}</p>
                      )}
                    </div>
                    
                    {editingIndex !== index && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditQuestion(index)}
                          className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Edit question"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(index)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete question"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {questions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p className="mb-4">No questions added yet</p>
                  <button
                    onClick={handleAddQuestion}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Add your first question
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Start Interview Button */}
          <div className="flex justify-center pt-6 border-t">
            <button
              onClick={handleStartInterview}
              disabled={questions.length === 0}
              className={`px-8 py-3 rounded-lg font-medium text-lg transition-colors ${
                questions.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              Start Interview ({questions.length} questions)
            </button>
          </div>
        </div>

        {/* Tips Section */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-amber-800 mb-3">
            💡 Interview Tips
          </h3>
          <ul className="space-y-2 text-amber-700">
            <li>• Make sure you're in a quiet environment with good lighting</li>
            <li>• Test your camera and microphone before starting</li>
            <li>• Have a glass of water nearby</li>
            <li>• Take your time to think before answering</li>
            <li>• Practice good posture and maintain eye contact with the camera</li>
          </ul>
        </div>
      </div>
    </div>
  );
}