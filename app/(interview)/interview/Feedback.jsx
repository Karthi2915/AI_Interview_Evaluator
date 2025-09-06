'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  CheckCircle, TrendingUp, Target, Clock, BarChart3, 
  Download, RefreshCw, Home, ArrowRight 
} from 'lucide-react';
import { useInterview } from '../../providers/InterviewProvider';

export default function Feedback() {
  const router = useRouter();
  const { interviewData, finishInterview, resetInterview } = useInterview();
  const [finalData, setFinalData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Check if we have interview data
    const savedData = localStorage.getItem('lastInterviewData');
    if (savedData) {
      setFinalData(JSON.parse(savedData));
    } else if (interviewData.questions.length > 0) {
      // Automatically finish interview and save data when component mounts
      setSaving(true);
      const data = finishInterview();
      setFinalData(data);
      setSaving(false);
    }
  }, [interviewData, finishInterview]);

  const handleNewInterview = () => {
    resetInterview();
    router.push('/');
  };

  const handleViewDashboard = () => {
    router.push('/dashboard');
  };

  if (saving || !finalData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-blue-600 mx-auto mb-6"></div>
          <p className="text-gray-600 text-xl">Processing your interview results...</p>
        </div>
      </div>
    );
  }

  const { questions, scores, overallScore, totalTime, skillCategories } = finalData;
  
  // Calculate performance metrics
  const excellentAnswers = scores.filter(score => score >= 90).length;
  const goodAnswers = scores.filter(score => score >= 70 && score < 90).length;
  const needsImprovementAnswers = scores.filter(score => score < 70).length;
  
  const avgTimePerQuestion = totalTime / questions.length / 60; // minutes
  
  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100 border-green-200';
    if (score >= 70) return 'text-blue-600 bg-blue-100 border-blue-200';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  const getPerformanceLevel = (score) => {
    if (score >= 90) return { level: 'Excellent', icon: '🌟', color: 'text-green-600' };
    if (score >= 80) return { level: 'Very Good', icon: '🎯', color: 'text-blue-600' };
    if (score >= 70) return { level: 'Good', icon: '👍', color: 'text-blue-500' };
    if (score >= 60) return { level: 'Fair', icon: '📈', color: 'text-yellow-600' };
    return { level: 'Needs Improvement', icon: '💪', color: 'text-red-600' };
  };

  const performance = getPerformanceLevel(overallScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-900">
              Interview Complete!
            </h1>
            <div className="flex gap-4">
              <button
                onClick={handleNewInterview}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                New Interview
              </button>
              <Link
                href="/"
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
              >
                <Home className="h-4 w-4" />
                Home
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Success Message */}
        <div className="bg-white rounded-2xl shadow-xl p-10 mb-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Congratulations! 
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            You've completed your interview. Here's how you performed:
          </p>
          
          {/* Overall Score */}
          <div className="inline-flex items-center gap-4 bg-gray-50 rounded-2xl px-8 py-6">
            <span className="text-4xl">{performance.icon}</span>
            <div className="text-left">
              <p className="text-4xl font-bold text-gray-900">{overallScore}%</p>
              <p className={`text-lg font-semibold ${performance.color}`}>
                {performance.level}
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-500">Total Questions</h3>
              <Target className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{questions.length}</p>
            <p className="text-sm text-gray-600">Answered</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-500">Duration</h3>
              <Clock className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{Math.round(totalTime / 60)}m</p>
            <p className="text-sm text-gray-600">
              {avgTimePerQuestion.toFixed(1)}m per question
            </p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-500">Strong Answers</h3>
              <TrendingUp className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-green-600">{excellentAnswers}</p>
            <p className="text-sm text-gray-600">90%+ score</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-500">Top Skill</h3>
              <BarChart3 className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-xl font-bold text-blue-600">
              {skillCategories.length > 0 
                ? skillCategories.reduce((max, skill) => skill.averageScore > max.averageScore ? skill : max).name
                : 'Communication'
              }
            </p>
            <p className="text-sm text-gray-600">Best category</p>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Score Distribution */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">
              Performance Distribution
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-6 h-6 bg-green-500 rounded-lg"></div>
                  <span className="text-gray-700 font-medium">Excellent (90-100%)</span>
                </div>
                <span className="font-bold text-gray-900 text-xl">{excellentAnswers}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-6 h-6 bg-blue-500 rounded-lg"></div>
                  <span className="text-gray-700 font-medium">Good (70-89%)</span>
                </div>
                <span className="font-bold text-gray-900 text-xl">{goodAnswers}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-6 h-6 bg-yellow-500 rounded-lg"></div>
                  <span className="text-gray-700 font-medium">Needs Work (<70%)</span>
                </div>
                <span className="font-bold text-gray-900 text-xl">{needsImprovementAnswers}</span>
              </div>
            </div>
          </div>

          {/* Skill Categories */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">
              Skill Assessment
            </h3>
            <div className="space-y-6">
              {skillCategories.map((skill, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">{skill.name}</span>
                    <span className="font-bold text-gray-900 text-xl">{skill.averageScore}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full ${
                        skill.averageScore >= 80 ? 'bg-green-500' :
                        skill.averageScore >= 60 ? 'bg-blue-500' : 'bg-yellow-500'
                      }`}
                      style={{ width: `${skill.averageScore}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Question-by-Question Results */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-8">
            Question-by-Question Results
          </h3>
          <div className="space-y-8">
            {questions.map((question, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-8 py-6 bg-gray-50 rounded-r-2xl">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-semibold text-gray-900 text-xl">
                    Question {index + 1}
                  </h4>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold border-2 ${getScoreColor(scores[index])}`}>
                    {scores[index]}%
                  </span>
                </div>
                <p className="text-gray-800 mb-4 font-medium text-lg">
                  {question.question || question}
                </p>
                <div className="bg-white p-6 rounded-xl">
                  <p className="text-sm text-gray-600 mb-3 font-semibold">Your Answer:</p>
                  <p className="text-gray-800">
                    {finalData.responses[index] || "No response recorded"}
                  </p>
                </div>
                {scores[index] < 70 && (
                  <div className="mt-4 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
                    <p className="text-sm text-yellow-800">
                      <strong>💡 Tip:</strong> Consider providing more specific examples and structuring your answer using the STAR method (Situation, Task, Action, Result).
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-10 text-center text-white">
          <h3 className="text-3xl font-semibold mb-6">
            What's Next?
          </h3>
          <p className="text-blue-100 mb-8 text-xl max-w-3xl mx-auto">
            Continue improving your interview skills or dive deeper into your performance data.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button
              onClick={handleViewDashboard}
              className="flex items-center justify-center gap-3 bg-white text-blue-600 px-10 py-4 rounded-xl hover:bg-gray-100 transition-colors font-semibold text-lg"
            >
              <BarChart3 className="h-6 w-6" />
              View Detailed Dashboard
              <ArrowRight className="h-5 w-5" />
            </button>
            
            <button
              onClick={handleNewInterview}
              className="flex items-center justify-center gap-3 border-2 border-white text-white px-10 py-4 rounded-xl hover:bg-white hover:text-blue-600 transition-colors font-semibold text-lg"
            >
              <RefreshCw className="h-6 w-6" />
              Take Another Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}