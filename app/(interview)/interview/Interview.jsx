'use client';

import { useEffect, useContext, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCompletion } from 'ai/react';
import Image from 'next/image';
import { 
  ArrowRight, 
  RotateCcw, 
  Phone, 
  Mic, 
  MicOff, 
  User,
  Clock,
  CheckCircle,
  ArrowLeft,
  Home
} from 'lucide-react';
import { JobContext } from '../../providers/JobProvider';
import { QuestionContext } from '../../providers/QuestionProvider';
import { UserDetailsContext } from '../../providers/UserDetailsProvider';
import { useInterview } from '../../providers/InterviewProvider';
import { useAudioRecorder } from 'react-audio-voice-recorder';
import WebCamera from './webcam';
import { Player } from '@lottiefiles/react-lottie-player';

export default function Interview({ onBackToSetup }) {
  const [jobInfo, setJobInfo] = useContext(JobContext);
  const [questions, setQuestions] = useContext(QuestionContext);
  const [userDetails, setUserDetails] = useContext(UserDetailsContext);
  const { submitResponse, currentQuestionIndex, currentQuestion, totalQuestions, finishInterview } = useInterview();

  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [redo, setRedo] = useState(false);
  const [interviewerTalking, setInterviewerTalking] = useState(false);
  const [questionDisplay, setQuestionDisplay] = useState('');
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [modalOpen, setModalOpen] = useState(true);

  const router = useRouter();
  const interviewerPlayer = useRef(null);
  const speech = useRef(null);
  const ready = useRef(false);

  // Load questions from localStorage if not already loaded
  useEffect(() => {
    const savedQuestions = localStorage.getItem('interviewQuestions');
    if (savedQuestions && questions.length === 0) {
      try {
        const parsedQuestions = JSON.parse(savedQuestions);
        setQuestions(parsedQuestions);
      } catch (error) {
        console.error('Error parsing saved questions:', error);
      }
    }
  }, [questions, setQuestions]);

  const { complete } = useCompletion({
    api: '/util/chatGPT',
    onFinish: (prompt, completion) => {
      textToSpeech(completion);
    },
  });

  const parseAudio = async (blob) => {
    const res = await fetch('/util/speechToText', {
      method: 'POST',
      body: blob,
    });

    const result = await res.json();
    const newQuestions = questions.slice();
    newQuestions[questionsAnswered]['answer'] = result.answer;

    setQuestions(newQuestions);
    
    // Submit response to new interview provider
    const mockScore = Math.floor(Math.random() * 30) + 70; // Generate score 70-100
    submitResponse(questionsAnswered, result.answer, mockScore);
    
    setQuestionsAnswered(questionsAnswered + 1);
  };

  const askQuestion = async () => {
    let requestBody = {};

    if (questionsAnswered == 0) {
      requestBody = {
        queryType: 'firstMessage',
        jobTitle: jobInfo.title || 'Software Developer',
        jobCompany: jobInfo.company || 'Tech Company',
        name: userDetails.name || 'Candidate',
        question: questions[0]?.question || 'Tell me about yourself.',
      };
    } else if (questionsAnswered < questions.length) {
      requestBody = {
        queryType: 'subsequentMessage',
        jobTitle: jobInfo.title || 'Software Developer',
        jobCompany: jobInfo.company || 'Tech Company',
        name: userDetails.name || 'Candidate',
        question: questions[questionsAnswered]?.question || 'Tell me more about your experience.',
        prevQuestion: questions[questionsAnswered - 1]?.question || '',
        prevAnswer: questions[questionsAnswered - 1]?.answer || '',
      };
    } else {
      requestBody = {
        queryType: 'lastMessage',
        jobTitle: jobInfo.title || 'Software Developer',
        jobCompany: jobInfo.company || 'Tech Company',
        name: userDetails.name || 'Candidate',
        prevQuestion: questions[questionsAnswered - 1]?.question || '',
        prevAnswer: questions[questionsAnswered - 1]?.answer || '',
      };
    }

    complete(requestBody);
  };

  const textToSpeech = async (input) => {
    const res = await fetch('util/textToSpeech', {
      method: 'POST',
      body: JSON.stringify({ text: input }),
    });

    const result = await res.arrayBuffer();
    const blob = new Blob([result], { type: 'audio/mpeg' });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);

    audio.addEventListener('ended', function () {
      setInterviewerTalking(false);
      interviewerPlayer.current?.setSeeker(239, false);
      if (questionsAnswered < questions.length) {
        startRecording();
        setQuestionDisplay(questions[questionsAnswered]?.question || '');
      } else {
        setInterviewComplete(true);
      }
    });

    if (ready.current) {
      audio.play();
      interviewerPlayer.current?.play();
      setInterviewerTalking(true);
    } else {
      speech.current = audio;
    }
  };

  const {
    startRecording,
    stopRecording,
    recordingBlob,
    isRecording,
    recordingTime,
  } = useAudioRecorder({
    noiseSuppression: true,
    echoCancellation: true,
  });

  const redoQuestion = () => {
    setRedo(true);
    stopRecording();
  };

  const handleEndInterview = () => {
    const finalData = finishInterview();
    router.push('/feedback');
  };

  useEffect(() => {
    if (questions.length > 0) {
      setQuestionDisplay(
        'Welcome to your interview, ' + (userDetails.name || 'Candidate').replace(/ .*/, '')
      );
    }
  }, [questions, userDetails.name]);

  useEffect(() => {
    if (!recordingBlob) return;

    if (redo) {
      setRedo(false);
      startRecording();
      return;
    }

    parseAudio(recordingBlob);
  }, [recordingBlob]);

  useEffect(() => {
    if (questions.length > 0) {
      askQuestion();
    }
  }, [questionsAnswered, questions]);

  const closeModal = () => {
    setModalOpen(false);
    ready.current = true;

    if (speech.current != null) {
      setTimeout(() => {
        speech.current.play();
        interviewerPlayer.current?.play();
        setInterviewerTalking(true);
      }, 1000);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading interview questions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Welcome Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-3xl mx-4 transform transition-all">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle className="h-10 w-10 text-blue-600" />
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Welcome to your interview!
              </h2>
              <div className="w-32 h-1 bg-blue-500 rounded-full mx-auto mb-8"></div>
              <p className="text-gray-600 mb-8 text-xl leading-relaxed">
                Once the interview starts, the interviewer will begin by welcoming
                you and asking you the first question. Here are some tips for the
                best interview experience:
              </p>
              
              <div className="text-left space-y-6 mb-10">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm font-bold">1</span>
                  </div>
                  <p className="text-gray-700 text-lg">Ensure you are in an environment with minimal background noise</p>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm font-bold">2</span>
                  </div>
                  <p className="text-gray-700 text-lg">Talk clearly at a regular pace in the direction of your microphone</p>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm font-bold">3</span>
                  </div>
                  <p className="text-gray-700 text-lg">Answer the questions appropriately and stay on topic</p>
                </div>
              </div>
              
              <p className="text-gray-600 mb-10 text-xl">
                Best of luck! We'll see you afterwards with your feedback.
              </p>
              
              <button
                onClick={closeModal}
                className="bg-blue-600 text-white px-12 py-4 rounded-xl hover:bg-blue-700 transition-colors font-semibold text-xl flex items-center gap-3 mx-auto shadow-lg"
              >
                Let's Go!
                <ArrowRight className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              {onBackToSetup && (
                <>
                  <button
                    onClick={onBackToSetup}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <ArrowLeft className="h-5 w-5" />
                    <span>Back to Setup</span>
                  </button>
                  <div className="h-6 w-px bg-gray-300"></div>
                </>
              )}
              <h1 className="text-2xl font-bold text-gray-900">Interview in Progress</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full border border-green-200">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-700 font-semibold">Live</span>
              </div>
              {isRecording && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-full border border-red-200">
                  <Clock className="h-4 w-4" />
                  <span className="font-mono font-semibold">{formatTime(recordingTime)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Question Section */}
        <div className="flex justify-between items-start mb-8">
          <div className="flex-1 max-w-4xl">
            <div className="w-32 h-1 bg-blue-500 rounded-full mb-6"></div>
            <h2 className="text-5xl font-bold text-gray-900 leading-tight">
              {questionDisplay}
            </h2>
          </div>
          
          <div className="bg-green-50 border-2 border-green-200 rounded-xl px-6 py-4 flex items-center gap-3">
            <span className="text-green-700 font-bold text-lg">
              {questions.length - questionsAnswered} {questions.length - questionsAnswered === 1 ? 'question' : 'questions'} left
            </span>
          </div>
        </div>

        {/* Video Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Interviewer */}
          <div className="relative">
            <div className="bg-gray-100 rounded-3xl overflow-hidden aspect-video flex items-center justify-center shadow-lg">
              <Player
                loop
                src='/Interviewer.json'
                style={{ width: '100%', height: '100%' }}
                ref={interviewerPlayer}
                speed={1.25}
              />
            </div>
            <div className="absolute bottom-6 left-6 bg-black bg-opacity-70 text-white px-4 py-2 rounded-full flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="font-semibold">Chandler Bing</span>
            </div>
          </div>

          {/* User Camera */}
          <div className="lg:col-span-2 relative">
            {/* Status Indicators */}
            <div className="absolute top-6 right-6 z-10 space-y-3">
              {interviewerTalking && (
                <div className="bg-red-100 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 transition-opacity shadow-lg">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="font-semibold">Please wait for the interviewer to finish</span>
                </div>
              )}
              
              {isRecording && (
                <div className="bg-green-100 border-2 border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-3 transition-opacity shadow-lg">
                  <Mic className="h-5 w-5" />
                  <span className="font-semibold">You may answer now</span>
                </div>
              )}
            </div>

            <div className="absolute bottom-6 left-6 bg-black bg-opacity-70 text-white px-4 py-2 rounded-full flex items-center gap-2 z-10">
              <User className="h-4 w-4" />
              <span className="font-semibold">{userDetails.name || 'Candidate'}</span>
            </div>

            <WebCamera />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex-1"></div>
          
          {/* Recording Controls */}
          <div className="flex items-center gap-6">
            <button
              onClick={redoQuestion}
              disabled={!isRecording}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-colors ${
                isRecording 
                  ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-2 border-yellow-300' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-200'
              }`}
            >
              <RotateCcw className="h-5 w-5" />
              Redo
            </button>

            <button
              onClick={interviewComplete ? handleEndInterview : stopRecording}
              disabled={!isRecording && !interviewComplete}
              className={`flex items-center gap-3 px-8 py-4 rounded-xl font-semibold transition-colors text-lg ${
                (isRecording || interviewComplete)
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {questionsAnswered === questions.length ? (
                <>
                  <Phone className="h-5 w-5" />
                  End Interview
                </>
              ) : (
                <>
                  Submit Answer
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </div>

          <div className="flex-1"></div>
        </div>

        {/* Progress Bar */}
        <div className="mt-10">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-gray-600">Progress</span>
            <span className="text-sm font-semibold text-gray-600">
              {questionsAnswered} of {questions.length} questions
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${(questionsAnswered / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}