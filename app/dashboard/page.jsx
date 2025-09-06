'use client';

import { useState, useEffect } from 'react';
import Dashboard from '../(interview)/dasboard/Dashboard';

export default function DashboardPage() {
  const [interviewData, setInterviewData] = useState(null);

  useEffect(() => {
    const savedData = localStorage.getItem('lastInterviewData');
    if (savedData) {
      setInterviewData(JSON.parse(savedData));
    }
  }, []);

  return <Dashboard interviewData={interviewData} />;
}