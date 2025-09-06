'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, Edit3, Save, X, Play } from 'lucide-react';
import { useInterview } from '../../providers/InterviewProvider';
import Interview from './Interview';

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
          // Don't auto-start, let user review first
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
    return <Interview onBackToSetup={handleBackToSetup} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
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

      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Source Indicator */}
        {questionSource === 'resume' && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center gap-3 text-blue-800 mb-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="font-semibold text-lg">Questions generated from your resume</span>
            </div>
            <p className="text-blue-700">
              These questions have been personalized based on your uploaded resume. You can edit them below or add new ones.
            </p>
          </div>
        )}

        {/* Interview Setup */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-3xl font-semibold text-gray-900 mb-8">
            Interview Configuration
          </h2>
          
          {/* Candidate Name */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Candidate Name (Optional)
            </label>
            <input
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="Enter your name for the interview report"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
            />
          </div>

          {/* Questions Section */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Interview Questions ({questions.length})
              </h3>
              <button
                onClick={handleAddQuestion}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors font-semibold"
              >
                <Plus className="h-5 w-5" />
                Add Question
              </button>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {questions.map((q, index) => (
                <div key={q.id} className="border-2 border-gray-100 rounded-xl p-6 hover:border-blue-200 transition-colors">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                          Question {index + 1}
                        </span>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full font-medium">
                          {q.category}
                        </span>
                      </div>
                      
                      {editingIndex === index ? (
                        <div className="space-y-4">
                          <textarea
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-lg"
                            rows={3}
                            autoFocus
                          />
                          <div className="flex gap-3">
                            <button
                              onClick={handleSaveEdit}
                              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors font-semibold"
                            >
                              <Save className="h-4 w-4" />
                              Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-600 transition-colors font-semibold"
                            >
                              <X className="h-4 w-4" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-800 text-lg leading-relaxed">{q.question}</p>
                      )}
                    </div>
                    
                    {editingIndex !== index && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditQuestion(index)}
                          className="p-3 text-gray-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
                          title="Edit question"
                        >
                          <Edit3 className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(index)}
                          className="p-3 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                          title="Delete question"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {questions.length === 0 && (
                <div className="text-center py-12 text-gray-500 border-2 border-dashed border-gray-200 rounded-xl">
                  <p className="mb-4 text-lg">No questions added yet</p>
                  <button
                    onClick={handleAddQuestion}
                    className="text-blue-600 hover:text-blue-800 font-semibold text-lg"
                  >
                    Add your first question
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Start Interview Button */}
          <div className="flex justify-center pt-8 border-t border-gray-100">
            <button
              onClick={handleStartInterview}
              disabled={questions.length === 0}
              className={`px-12 py-4 rounded-xl font-semibold text-xl transition-colors flex items-center gap-3 ${
                questions.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
              }`}
            >
              <Play className="h-6 w-6" />
              Start Interview ({questions.length} questions)
            </button>
          </div>
        </div>

        {/* Tips Section */}
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-8">
          <h3 className="text-xl font-semibold text-amber-800 mb-4">
            💡 Interview Tips
          </h3>
          <ul className="space-y-3 text-amber-700">
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
              <span>Make sure you're in a quiet environment with good lighting</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
              <span>Test your camera and microphone before starting</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
              <span>Have a glass of water nearby</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
              <span>Take your time to think before answering</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
              <span>Practice good posture and maintain eye contact with the camera</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}