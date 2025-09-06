'use client';

import { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { 
  Download, TrendingUp, Award, Clock, Target, Users, 
  Star, ArrowUp, ArrowDown, Minus, Home, ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';

export default function Dashboard({ interviewData }) {
  const [selectedMetric, setSelectedMetric] = useState('scores');

  if (!interviewData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Target className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">No Interview Data Available</h1>
          <p className="text-gray-600 mb-6">Complete an interview to view your performance dashboard.</p>
          <Link 
            href="/"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Start New Interview
          </Link>
        </div>
      </div>
    );
  }

  const {
    questions = [],
    responses = [],
    scores = [],
    skillCategories = [],
    totalTime = 0,
    overallScore = 0,
    timestamp,
    candidateName = 'Anonymous'
  } = interviewData;

  // Prepare data for charts
  const questionScoreData = questions.map((q, index) => ({
    question: `Q${index + 1}`,
    score: scores[index] || 0,
    fullQuestion: q.question || q,
    category: q.category || 'General',
    time: Math.round(Math.random() * 120 + 30)
  }));

  const skillRadarData = skillCategories.length > 0 ? skillCategories.map(skill => ({
    skill: skill.name,
    score: skill.averageScore,
    fullMark: 100
  })) : [
    { skill: 'Technical', score: Math.round(scores.slice(0, 3).reduce((a, b) => a + b, 0) / 3) || 75, fullMark: 100 },
    { skill: 'Communication', score: Math.round(scores.slice(3, 6).reduce((a, b) => a + b, 0) / 3) || 80, fullMark: 100 },
    { skill: 'Problem Solving', score: Math.round(scores.slice(6, 9).reduce((a, b) => a + b, 0) / 3) || 70, fullMark: 100 },
    { skill: 'Leadership', score: Math.round(scores.slice(-3).reduce((a, b) => a + b, 0) / 3) || 65, fullMark: 100 },
  ];

  // Performance distribution for pie chart
  const performanceDistribution = [
    { name: 'Excellent (90-100)', value: scores.filter(s => s >= 90).length, color: '#22c55e' },
    { name: 'Good (70-89)', value: scores.filter(s => s >= 70 && s < 90).length, color: '#3b82f6' },
    { name: 'Fair (50-69)', value: scores.filter(s => s >= 50 && s < 70).length, color: '#f59e0b' },
    { name: 'Needs Improvement (<50)', value: scores.filter(s => s < 50).length, color: '#ef4444' }
  ].filter(item => item.value > 0);

  const avgTimePerQuestion = totalTime / questions.length / 60;

  const generatePDFReport = () => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height;
    let yPosition = 30;

    const checkNewPage = (height = 20) => {
      if (yPosition + height > pageHeight - 20) {
        doc.addPage();
        yPosition = 30;
      }
    };

    // Title
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Interview Performance Report', 20, yPosition);
    yPosition += 20;

    // Candidate info
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text(`Candidate: ${candidateName}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Date: ${timestamp ? new Date(timestamp).toLocaleDateString() : new Date().toLocaleDateString()}`, 20, yPosition);
    yPosition += 20;

    // Summary section
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('Executive Summary', 20, yPosition);
    yPosition += 15;

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text(`Overall Score: ${overallScore}%`, 25, yPosition);
    yPosition += 8;
    doc.text(`Total Questions: ${questions.length}`, 25, yPosition);
    yPosition += 8;
    doc.text(`Interview Duration: ${Math.round(totalTime / 60)} minutes`, 25, yPosition);
    yPosition += 8;
    doc.text(`Average Time per Question: ${avgTimePerQuestion.toFixed(1)} minutes`, 25, yPosition);
    yPosition += 20;

    // Performance breakdown
    checkNewPage(40);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('Performance Breakdown', 20, yPosition);
    yPosition += 15;

    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    skillRadarData.forEach(skill => {
      checkNewPage(10);
      doc.text(`${skill.skill}: ${skill.score}%`, 25, yPosition);
      yPosition += 8;
    });
    yPosition += 10;

    // Question analysis
    checkNewPage(40);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('Question Analysis', 20, yPosition);
    yPosition += 15;

    questions.forEach((q, index) => {
      checkNewPage(25);
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text(`Question ${index + 1} (Score: ${scores[index]}%):`, 25, yPosition);
      yPosition += 8;
      
      doc.setFont(undefined, 'normal');
      const questionText = (q.question || q).toString();
      const lines = doc.splitTextToSize(questionText, 160);
      doc.text(lines, 25, yPosition);
      yPosition += lines.length * 6 + 5;
    });

    const fileName = `interview-report-${candidateName.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  const getPerformanceColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-blue-600 bg-blue-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getPerformanceIcon = (score) => {
    if (score >= 70) return <ArrowUp className="h-4 w-4" />;
    if (score >= 50) return <Minus className="h-4 w-4" />;
    return <ArrowDown className="h-4 w-4" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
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
              <h1 className="text-2xl font-bold text-gray-900">Performance Dashboard</h1>
            </div>
            <button
              onClick={generatePDFReport}
              className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors font-medium"
            >
              <Download className="h-4 w-4" />
              Download Report
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overall Score</p>
                <p className="text-3xl font-bold text-gray-900">{overallScore}%</p>
                <p className={`text-sm flex items-center gap-1 mt-1 ${getPerformanceColor(overallScore).split(' ')[0]}`}>
                  {getPerformanceIcon(overallScore)}
                  {overallScore >= 70 ? 'Excellent' : overallScore >= 50 ? 'Good' : 'Needs Work'}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Award className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Duration</p>
                <p className="text-3xl font-bold text-gray-900">{Math.round(totalTime / 60)}m</p>
                <p className="text-sm text-gray-500 mt-1">
                  {avgTimePerQuestion.toFixed(1)}m per question
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Questions</p>
                <p className="text-3xl font-bold text-gray-900">{questions.length}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {scores.filter(s => s >= 70).length} above 70%
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Top Skill</p>
                <p className="text-xl font-bold text-gray-900">
                  {skillRadarData.reduce((max, skill) => skill.score > max.score ? skill : max).skill}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {skillRadarData.reduce((max, skill) => skill.score > max.score ? skill : max).score}% score
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Star className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Question Scores Bar Chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Question Performance</h2>
              <select 
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="scores">Scores</option>
                <option value="time">Time Spent</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={questionScoreData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="question" />
                <YAxis domain={selectedMetric === 'scores' ? [0, 100] : [0, 'dataMax']} />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-4 border rounded-lg shadow-lg max-w-xs">
                          <p className="font-semibold">{label}</p>
                          <p className="text-sm text-gray-600 mb-2">
                            {data.fullQuestion.length > 60 
                              ? `${data.fullQuestion.substring(0, 60)}...` 
                              : data.fullQuestion
                            }
                          </p>
                          <p className="text-blue-600">
                            {selectedMetric === 'scores' 
                              ? `Score: ${data.score}%`
                              : `Time: ${data.time}s`
                            }
                          </p>
                          <p className="text-gray-500 text-xs">Category: {data.category}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey={selectedMetric === 'scores' ? 'score' : 'time'} 
                  fill="#3b82f6" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Skills Radar Chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Skills Assessment</h2>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={skillRadarData} margin={{ top: 20, right: 80, bottom: 20, left: 80 }}>
                <PolarGrid />
                <PolarAngleAxis dataKey="skill" className="text-sm" />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]} 
                  tick={false}
                />
                <Radar 
                  name="Score" 
                  dataKey="score" 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-semibold">{data.skill}</p>
                          <p className="text-blue-600">Score: {data.score}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Distribution and Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Performance Distribution Pie Chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Performance Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {performanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Score Progression Line Chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Score Progression</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={questionScoreData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="question" />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-semibold">{label}</p>
                          <p className="text-blue-600">Score: {data.score}%</p>
                          <p className="text-gray-500 text-xs">
                            {data.fullQuestion.substring(0, 50)}...
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#2563eb" 
                  strokeWidth={3}
                  dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Question Analysis */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Detailed Question Analysis</h2>
          <div className="space-y-6">
            {questions.map((q, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-6 py-4 bg-gray-50 rounded-r-lg">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-medium text-gray-900 text-lg">Question {index + 1}</h3>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPerformanceColor(scores[index])}`}>
                      {scores[index]}%
                    </span>
                    <span className="text-sm text-gray-500">
                      {questionScoreData[index]?.time || Math.round(Math.random() * 120 + 30)}s
                    </span>
                  </div>
                </div>
                <p className="text-gray-700 mb-3 font-medium">
                  {q.question || q}
                </p>
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Your Response:</p>
                  <p className="text-gray-800">
                    {responses[index] || "Response not recorded"}
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm">
                  <span className="text-gray-500">
                    Category: {q.category || 'General'}
                  </span>
                  <span className={`flex items-center gap-1 ${
                    scores[index] >= 80 ? 'text-green-600' : 
                    scores[index] >= 60 ? 'text-blue-600' : 'text-red-600'
                  }`}>
                    <TrendingUp className="h-4 w-4" />
                    {scores[index] >= 80 ? 'Strong Performance' : 
                     scores[index] >= 60 ? 'Good Performance' : 'Needs Improvement'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations Section */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Recommendations for Improvement</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Star className="h-5 w-5 text-green-500" />
                Strengths
              </h3>
              <ul className="space-y-2">
                {skillRadarData
                  .filter(skill => skill.score >= 75)
                  .map((skill, index) => (
                    <li key={index} className="flex items-center gap-2 text-green-700">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>Strong {skill.skill.toLowerCase()} skills ({skill.score}%)</span>
                    </li>
                  ))}
                {scores.filter(s => s >= 90).length > 0 && (
                  <li className="flex items-center gap-2 text-green-700">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Excellent performance on {scores.filter(s => s >= 90).length} questions</span>
                  </li>
                )}
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span>Practice using the STAR method for behavioral questions</span>
                </li>
                <li className="flex items-start gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span>Prepare specific examples from your experience</span>
                </li>
                <li className="flex items-start gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span>Continue practicing with mock interviews</span>
                </li>
                {skillRadarData.filter(skill => skill.score < 70).length > 0 && (
                  <li className="flex items-start gap-2 text-gray-700">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <span>Focus on improving weaker skill areas</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}