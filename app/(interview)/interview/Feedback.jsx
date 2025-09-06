//app/(interview)/interview/Feedback.jsx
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
    // Automatically finish interview and save data when component mounts
    if (interviewData.questions.length > 0 && !finalData) {
      setSaving(true);
      const data = finishInterview();
      setFinalData(data);
      setSaving(false);
    }
  }, [interviewData, finalData, finishInterview]);

  const handleNewInterview = () => {
    resetInterview();
    router.push('/');
  };

  const handleViewDashboard = () => {
    router.push('/dashboard');
  };

  if (saving || !finalData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Processing your interview results...</p>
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
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-blue-600 bg-blue-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-900">
              Interview Complete!
            </h1>
            <div className="flex gap-3">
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
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Congratulations! 
          </h2>
          <p className="text-xl text-gray-600 mb-6">
            You've completed your interview. Here's how you performed:
          </p>
          
          {/* Overall Score */}
          <div className="inline-flex items-center gap-3 bg-gray-50 rounded-lg px-6 py-4">
            <span className="text-2xl">{performance.icon}</span>
            <div className="text-left">
              <p className="text-3xl font-bold text-gray-900">{overallScore}%</p>
              <p className={`text-sm font-medium ${performance.color}`}>
                {performance.level}
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Total Questions</h3>
              <Target className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{questions.length}</p>
            <p className="text-sm text-gray-600">Answered</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Duration</h3>
              <Clock className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{Math.round(totalTime / 60)}m</p>
            <p className="text-sm text-gray-600">
              {avgTimePerQuestion.toFixed(1)}m per question
            </p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Strong Answers</h3>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-green-600">{excellentAnswers}</p>
            <p className="text-sm text-gray-600">90%+ score</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Top Skill</h3>
              <BarChart3 className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-lg font-bold text-blue-600">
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
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Performance Distribution
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-gray-700">Excellent (90-100%)</span>
                </div>
                <span className="font-semibold text-gray-900">{excellentAnswers}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className="text-gray-700">Good (70-89%)</span>
                </div>
                <span className="font-semibold text-gray-900">{goodAnswers}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-gray-700">Needs Work (&lt;70%)</span>
                </div>
                <span className="font-semibold text-gray-900">{needsImprovementAnswers}</span>
              </div>
            </div>
          </div>

          {/* Skill Categories */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Skill Assessment
            </h3>
            <div className="space-y-4">
              {skillCategories.map((skill, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">{skill.name}</span>
                    <span className="font-semibold text-gray-900">{skill.averageScore}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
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
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Question-by-Question Results
          </h3>
          <div className="space-y-6">
            {questions.map((question, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-6 py-4 bg-gray-50 rounded-r-lg">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-medium text-gray-900 text-lg">
                    Question {index + 1}
                  </h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(scores[index])}`}>
                    {scores[index]}%
                  </span>
                </div>
                <p className="text-gray-800 mb-3 font-medium">
                  {question.question || question}
                </p>
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Your Answer:</p>
                  <p className="text-gray-800">
                    {finalData.responses[index] || "No response recorded"}
                  </p>
                </div>
                {scores[index] < 70 && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      <strong>💡 Tip:</strong> Consider providing more specific examples and structuring your answer using the STAR method (Situation, Task, Action, Result).
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recommendations for Improvement
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-green-800 mb-3">✅ Strengths</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                {excellentAnswers > 0 && (
                  <li>• Excellent performance on {excellentAnswers} question{excellentAnswers > 1 ? 's' : ''}</li>
                )}
                {avgTimePerQuestion < 3 && (
                  <li>• Good time management - concise responses</li>
                )}
                {skillCategories.filter(s => s.averageScore >= 80).map(skill => (
                  <li key={skill.name}>• Strong {skill.name.toLowerCase()} skills</li>
                ))}
                {overallScore >= 80 && (
                  <li>• Overall strong interview performance</li>
                )}
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-orange-800 mb-3">🎯 Areas to Focus On</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                {needsImprovementAnswers > 0 && (
                  <li>• Work on {needsImprovementAnswers} question{needsImprovementAnswers > 1 ? 's' : ''} that scored below 70%</li>
                )}
                {avgTimePerQuestion > 5 && (
                  <li>• Practice giving more concise answers</li>
                )}
                {skillCategories.filter(s => s.averageScore < 70).map(skill => (
                  <li key={skill.name}>• Improve {skill.name.toLowerCase()} skills</li>
                ))}
                <li>• Practice using the STAR method for behavioral questions</li>
                <li>• Prepare specific examples from your experience</li>
                <li>• Continue practicing with mock interviews</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-8 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            What's Next?
          </h3>
          <p className="text-gray-600 mb-6">
            Continue improving your interview skills or dive deeper into your performance data.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleViewDashboard}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <BarChart3 className="h-5 w-5" />
              View Detailed Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            
            <button
              onClick={handleNewInterview}
              className="flex items-center justify-center gap-2 border border-blue-600 text-blue-600 px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors font-medium"
            >
              <RefreshCw className="h-5 w-5" />
              Take Another Interview
            </button>
            
            <Link
              href="/"
              className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              <Home className="h-5 w-5" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}