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
  CheckCircle
} from 'lucide-react';
import { JobContext } from '../../providers/JobProvider';
import { QuestionContext } from '../../providers/QuestionProvider';
import { UserDetailsContext } from '../../providers/UserDetailsProvider';
import { useInterview } from '../../providers/InterviewProvider';
import { useAudioRecorder } from 'react-audio-voice-recorder';
import WebCamera from './webcam';
import { Player } from '@lottiefiles/react-lottie-player';

export default function Interview() {
  const [jobInfo, setJobInfo] = useContext(JobContext);
  const [questions, setQuestions] = useContext(QuestionContext);
  const [userDetails, setUserDetails] = useContext(UserDetailsContext);
  const { submitResponse, currentQuestionIndex, currentQuestion, totalQuestions } = useInterview();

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
        jobTitle: jobInfo.title,
        jobCompany: jobInfo.company,
        name: userDetails.name,
        question: questions[0].question,
      };
    } else if (questionsAnswered < questions.length) {
      requestBody = {
        queryType: 'subsequentMessage',
        jobTitle: jobInfo.title,
        jobCompany: jobInfo.company,
        name: userDetails.name,
        question: questions[questionsAnswered].question,
        prevQuestion: questions[questionsAnswered - 1].question,
        prevAnswer: questions[questionsAnswered - 1].answer,
      };
    } else {
      requestBody = {
        queryType: 'lastMessage',
        jobTitle: jobInfo.title,
        jobCompany: jobInfo.company,
        name: userDetails.name,
        prevQuestion: questions[questionsAnswered - 1].question,
        prevAnswer: questions[questionsAnswered - 1].answer,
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
        setQuestionDisplay(questions[questionsAnswered].question);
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

  useEffect(() => {
    setQuestionDisplay(
      'Welcome to your interview, ' + userDetails.name.replace(/ .*/, '')
    );
  }, []);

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
    askQuestion();
  }, [questionsAnswered]);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Welcome Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-4 transform transition-all">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Welcome to your interview!
              </h2>
              <div className="w-24 h-1 bg-blue-500 rounded-full mx-auto mb-6"></div>
              <p className="text-gray-600 mb-6 text-lg leading-relaxed">
                Once the interview starts, the interviewer will begin by welcoming
                you and asking you the first question. Here are some tips for the
                best interview experience:
              </p>
              
              <div className="text-left space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-sm font-semibold">1</span>
                  </div>
                  <p className="text-gray-700">Ensure you are in an environment with minimal background noise</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-sm font-semibold">2</span>
                  </div>
                  <p className="text-gray-700">Talk clearly at a regular pace in the direction of your microphone</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-sm font-semibold">3</span>
                  </div>
                  <p className="text-gray-700">Answer the questions appropriately and stay on topic</p>
                </div>
              </div>
              
              <p className="text-gray-600 mb-8 text-lg">
                Best of luck! We'll see you afterwards with your feedback.
              </p>
              
              <button
                onClick={closeModal}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 mx-auto"
              >
                Let's Go!
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Interview in Progress</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-green-700 text-sm font-medium">Live</span>
              </div>
              {isRecording && (
                <div className="flex items-center gap-2 text-red-600">
                  <Clock className="h-4 w-4" />
                  <span className="font-mono">{formatTime(recordingTime)}</span>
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
            <div className="w-24 h-1 bg-blue-500 rounded-full mb-4"></div>
            <h2 className="text-4xl font-bold text-gray-900 leading-tight">
              {questionDisplay}
            </h2>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center gap-2">
            <span className="text-green-700 font-semibold">
              {questions.length - questionsAnswered} {questions.length - questionsAnswered === 1 ? 'question' : 'questions'} left
            </span>
          </div>
        </div>

        {/* Video Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Interviewer */}
          <div className="relative">
            <div className="bg-gray-100 rounded-2xl overflow-hidden aspect-video flex items-center justify-center">
              <Player
                loop
                src='/Interviewer.json'
                style={{ width: '100%', height: '100%' }}
                ref={interviewerPlayer}
                speed={1.25}
              />
            </div>
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-60 text-white px-3 py-1 rounded-full flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="text-sm font-medium">Chandler Bing</span>
            </div>
          </div>

          {/* User Camera */}
          <div className="lg:col-span-2 relative">
            {/* Status Indicators */}
            <div className="absolute top-4 right-4 z-10 space-y-2">
              {interviewerTalking && (
                <div className="bg-red-100 border border-red-200 text-red-700 px-3 py-2 rounded-lg flex items-center gap-2 transition-opacity">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">Please wait for the interviewer to finish</span>
                </div>
              )}
              
              {isRecording && (
                <div className="bg-green-100 border border-green-200 text-green-700 px-3 py-2 rounded-lg flex items-center gap-2 transition-opacity">
                  <Mic className="h-4 w-4" />
                  <span className="text-sm font-medium">You may answer now</span>
                </div>
              )}
            </div>

            <div className="absolute bottom-4 left-4 bg-black bg-opacity-60 text-white px-3 py-1 rounded-full flex items-center gap-2 z-10">
              <User className="h-4 w-4" />
              <span className="text-sm font-medium">{userDetails.name}</span>
            </div>

            <WebCamera />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex-1"></div>
          
          {/* Recording Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={redoQuestion}
              disabled={!isRecording}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isRecording 
                  ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              Redo
            </button>

            <button
              onClick={interviewComplete ? () => router.push('/feedback') : stopRecording}
              disabled={!isRecording && !interviewComplete}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                (isRecording || interviewComplete)
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {questionsAnswered === questions.length ? (
                <>
                  <Phone className="h-4 w-4" />
                  End Interview
                </>
              ) : (
                <>
                  Submit Answer
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          <div className="flex-1"></div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Progress</span>
            <span className="text-sm text-gray-600">
              {questionsAnswered} of {questions.length} questions
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(questionsAnswered / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}