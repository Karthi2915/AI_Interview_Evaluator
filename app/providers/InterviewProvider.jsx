'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const InterviewContext = createContext();

export function useInterview() {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
}

export function InterviewProvider({ children }) {
  const [interviewData, setInterviewData] = useState({
    questions: [],
    responses: [],
    scores: [],
    skillCategories: [],
    totalTime: 0,
    overallScore: 0,
    timestamp: null,
    candidateName: '',
    questionSource: 'manual' // 'manual' or 'resume'
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isInterviewActive, setIsInterviewActive] = useState(false);
  const [startTime, setStartTime] = useState(null);

  // Load questions from localStorage when component mounts
  useEffect(() => {
    const savedQuestions = localStorage.getItem('interviewQuestions');
    const questionSource = localStorage.getItem('questionSource') || 'manual';
    
    if (savedQuestions) {
      try {
        const questions = JSON.parse(savedQuestions);
        setInterviewData(prev => ({
          ...prev,
          questions,
          questionSource
        }));
      } catch (error) {
        console.error('Error parsing saved questions:', error);
      }
    }
  }, []);

  const startInterview = (questions, candidateName = 'Anonymous') => {
    const timestamp = new Date().toISOString();
    setInterviewData(prev => ({
      ...prev,
      questions,
      candidateName,
      timestamp,
      responses: new Array(questions.length).fill(''),
      scores: new Array(questions.length).fill(0)
    }));
    setCurrentQuestionIndex(0);
    setIsInterviewActive(true);
    setStartTime(Date.now());
  };

  const submitResponse = (questionIndex, response, score) => {
    setInterviewData(prev => {
      const newResponses = [...prev.responses];
      const newScores = [...prev.scores];
      
      newResponses[questionIndex] = response;
      newScores[questionIndex] = score;
      
      return {
        ...prev,
        responses: newResponses,
        scores: newScores
      };
    });
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < interviewData.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const finishInterview = () => {
    const endTime = Date.now();
    const totalTime = startTime ? (endTime - startTime) / 1000 : 0;
    
    // Calculate overall score
    const validScores = interviewData.scores.filter(score => score > 0);
    const overallScore = validScores.length > 0 
      ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)
      : 0;

    // Generate skill categories based on questions
    const skillCategories = generateSkillCategories(interviewData.questions, interviewData.scores);

    const finalData = {
      ...interviewData,
      totalTime,
      overallScore,
      skillCategories,
      timestamp: new Date().toISOString()
    };

    setInterviewData(finalData);
    setIsInterviewActive(false);
    
    // Save to localStorage for dashboard access
    localStorage.setItem('lastInterviewData', JSON.stringify(finalData));
    
    return finalData;
  };

  const generateSkillCategories = (questions, scores) => {
    const categories = {
      'Technical': [],
      'Communication': [],
      'Problem Solving': [],
      'Leadership': [],
      'General': []
    };

    questions.forEach((question, index) => {
      const category = question.category || categorizeQuestion(question.question || question);
      if (categories[category]) {
        categories[category].push(scores[index] || 0);
      } else {
        categories['General'].push(scores[index] || 0);
      }
    });

    return Object.entries(categories)
      .filter(([_, scores]) => scores.length > 0)
      .map(([name, scores]) => ({
        name,
        averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      }));
  };

  const categorizeQuestion = (questionText) => {
    const question = questionText.toLowerCase();
    
    if (question.includes('technical') || question.includes('code') || question.includes('programming') || 
        question.includes('algorithm') || question.includes('framework') || question.includes('technology')) {
      return 'Technical';
    }
    
    if (question.includes('team') || question.includes('lead') || question.includes('manage') || 
        question.includes('leadership') || question.includes('delegate')) {
      return 'Leadership';
    }
    
    if (question.includes('problem') || question.includes('challenge') || question.includes('solve') || 
        question.includes('difficult') || question.includes('debug')) {
      return 'Problem Solving';
    }
    
    if (question.includes('communicate') || question.includes('explain') || question.includes('present') || 
        question.includes('tell me about')) {
      return 'Communication';
    }
    
    return 'General';
  };

  const resetInterview = () => {
    setInterviewData({
      questions: [],
      responses: [],
      scores: [],
      skillCategories: [],
      totalTime: 0,
      overallScore: 0,
      timestamp: null,
      candidateName: '',
      questionSource: 'manual'
    });
    setCurrentQuestionIndex(0);
    setIsInterviewActive(false);
    setStartTime(null);
    
    // Clear localStorage
    localStorage.removeItem('interviewQuestions');
    localStorage.removeItem('questionSource');
    localStorage.removeItem('lastInterviewData');
  };

  const updateQuestions = (questions) => {
    setInterviewData(prev => ({
      ...prev,
      questions,
      responses: new Array(questions.length).fill(''),
      scores: new Array(questions.length).fill(0)
    }));
    
    // Save to localStorage
    localStorage.setItem('interviewQuestions', JSON.stringify(questions));
  };

  const getProgress = () => {
    if (interviewData.questions.length === 0) return 0;
    return Math.round(((currentQuestionIndex + 1) / interviewData.questions.length) * 100);
  };

  const value = {
    // State
    interviewData,
    currentQuestionIndex,
    isInterviewActive,
    
    // Actions
    startInterview,
    submitResponse,
    nextQuestion,
    previousQuestion,
    finishInterview,
    resetInterview,
    updateQuestions,
    
    // Computed values
    getProgress,
    isLastQuestion: currentQuestionIndex === interviewData.questions.length - 1,
    isFirstQuestion: currentQuestionIndex === 0,
    currentQuestion: interviewData.questions[currentQuestionIndex],
    totalQuestions: interviewData.questions.length
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
}