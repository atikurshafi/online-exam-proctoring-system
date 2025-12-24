import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useCourseContent from "../hooks/useCourseContent";
import * as faceapi from 'face-api.js';
import { AuthContext } from "../providers/AuthProvider";
import useAxiosPublic from "../hooks/useAxiosPublic";
import toast, { Toaster } from "react-hot-toast";

const QuizPage = () => {
  const videoRef = useRef();
  const [stream, setStream] = useState(null);
  const { courseId, quizName } = useParams();
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(600);
  const [modalMessage, setModalMessage] = useState("quiz");
  const [examStarted, setExamStarted] = useState(false);
  const [examTerminated, setExamTerminated] = useState(false);
  const [faceIssueExamTerminated, setFaceIssueExamTerminated] = useState(false);
  const [cheatingDetected, setCheatingDetected] = useState(false);
  const [showCheatingPopup, setShowCheatingPopup] = useState(false);
  const [isLoading, courseContents] = useCourseContent(courseId);
  // Use refs to track cheating status for useCallback
  const cheatingDetectedRef = useRef(false);
  const faceIssueRef = useRef(false);
  const examTerminatedRef = useRef(false);
  const examRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const axiosPublic = useAxiosPublic();
  const [totalScore, setTotalScore] = useState(0);
  const navigate = useNavigate();

  const loadModels = async () => {
    const MODEL_URL = '/models';
    await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
    await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
    await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
    await faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL);
  };

  const startVideo = () => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((mediaStream) => {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
      })
      .catch((err) => console.error(err));
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const calculateScore = useCallback(() => {
    if (!selectedQuiz) return 0;
    const questions = selectedQuiz.quizQuestions;
    let score = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        score++;
      }
    });
    return score;
  }, [selectedQuiz, answers]);

  const handleSubmit = useCallback(async (isCheating = false) => {
    // Check if user exists
    if (!user || !user.email) {
      console.error('User not found or email missing');
      toast.error('User authentication error. Please login again.');
      return;
    }

    setExamStarted(false);
    const score = calculateScore();
    setTotalScore(score);
    
    // Use refs to get latest cheating status
    const cheatingStatus = isCheating || cheatingDetectedRef.current || faceIssueRef.current || examTerminatedRef.current;
    
    const submission = {
      courseId,
      quizName,
      answers,
      score,
      cheatingDetected: cheatingStatus,
      examStatus: cheatingStatus ? 'cheating_detected' : 'completed'
    };
    
    try {
      console.log('Submitting exam:', submission);
      console.log('User email:', user.email);
      const response = await axiosPublic.post(`/addSubmission/${user.email}`, submission);
      console.log('Submission successful:', response.data);

      if (examTerminatedRef.current) {
        setModalMessage(`Your exam was terminated due to leaving the quiz. Your score is: ${score}/${selectedQuiz?.quizQuestions?.length || 0}`);
      } else if (cheatingStatus) {
        setModalMessage(`Your exam was terminated due to cheating detection. Your score is: ${score}/${selectedQuiz?.quizQuestions?.length || 0}`);
      } else {
        setModalMessage(`Your answers have been successfully submitted. Your score is: ${score}/${selectedQuiz?.quizQuestions?.length || 0}`);
      }
    } catch (error) {
      console.error('Error submitting exam:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);
      toast.error(`Failed to submit exam results: ${error.response?.data?.message || error.message || 'Unknown error'}`);
    }
  }, [courseId, quizName, answers, user, selectedQuiz, calculateScore, axiosPublic]);

  const savePersonDescriptor = (person) => {
    axiosPublic.post('/verifyFace', person)
      .then((result) => {
        if (!result.data.match) {
          // Cheating detected - face mismatch
          setCheatingDetected(true);
          cheatingDetectedRef.current = true;
          setFaceIssueExamTerminated(true);
          faceIssueRef.current = true;
          setShowCheatingPopup(true);
          stopCamera();
          // Submit with cheating flag
          handleSubmit(true);
        } else {
          console.log(result);
        }
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to check face data from database");
        // Treat verification failure as potential cheating
        setCheatingDetected(true);
        cheatingDetectedRef.current = true;
        setFaceIssueExamTerminated(true);
        faceIssueRef.current = true;
        setShowCheatingPopup(true);
        stopCamera();
        handleSubmit(true);
      });
  };

  const detectFaceInRealTime = async () => {
    if (videoRef.current) {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        console.log('Detected successfully');
        setLoading(false);
        const { descriptor } = detection;
        const person = {
          email: user.email,
          descriptor: Array.from(descriptor),
        };
        savePersonDescriptor(person);
      } else {
        console.log('No face detected during exam.');
        // Cheating detected - no face visible
        setCheatingDetected(true);
        cheatingDetectedRef.current = true;
        setFaceIssueExamTerminated(true);
        faceIssueRef.current = true;
        setShowCheatingPopup(true);
        stopCamera();
        handleSubmit(true);
      }
    }
  };

  useEffect(() => {
    let interval;
    if (modalMessage === null && examStarted) {
      startVideo();
      loadModels();
      interval = setInterval(() => {
        detectFaceInRealTime();
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [modalMessage, examStarted]);

  useEffect(() => {
    let timer;
    if (examStarted && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      handleSubmit();
    }
    return () => clearTimeout(timer);
  }, [timeLeft, examStarted, handleSubmit]);

  useEffect(() => {
    if (!isLoading && courseContents?.quizes) {
      const quiz = courseContents.quizes.find((q) => q.quizName === quizName);
      setSelectedQuiz(quiz || null);
    }
  }, [courseContents, quizName, isLoading]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && examStarted) {
        // Tab switch detected - potential cheating
        setCheatingDetected(true);
        cheatingDetectedRef.current = true;
        setExamTerminated(true);
        examTerminatedRef.current = true;
        setShowCheatingPopup(true);
        stopCamera();
        handleSubmit(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [examStarted, handleSubmit]);

  const handleOptionClick = (questionIndex, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: option,
    }));
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="min-h-screen bg-[#E0E0E0] p-5 relative">
      {/* Cheating Detected Popup */}
      {showCheatingPopup && (
        <div className="fixed inset-0 bg-red-900 bg-opacity-90 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-2xl w-96 text-center border-4 border-red-600">
            <div className="mb-4">
              <svg className="mx-auto h-16 w-16 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-red-600 mb-4">CHEATING DETECTED!</h2>
            <p className="text-lg text-gray-700 mb-2">
              Face recognition mismatch or no face detected.
            </p>
            <p className="text-md text-gray-600 mb-6">
              Your exam has been terminated and flagged for review.
            </p>
            <button
              onClick={() => {
                setShowCheatingPopup(false);
                // The modalMessage will be set by handleSubmit, so it will show automatically
                if (!modalMessage) {
                  // If no message yet, navigate away
                  navigate(`/courseContent/${courseId}`);
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {modalMessage === null && (
        <div>
          <video
            ref={videoRef}
            autoPlay
            className="transform scale-x-[-1] border-4 border-[#212121] fixed bottom-4 left-4 w-40 h-30"
          />
        </div>
      )}

      {modalMessage && !showCheatingPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded shadow-lg w-96 text-center">
            <p className="text-[#616161]">
              {modalMessage === "quiz"
                ? "Quizzes are sensitive assessments. Your camera must remain on, and any browser tab switches or external actions will result in termination."
                : modalMessage}
            </p>
            <button
              onClick={() => {
                if (modalMessage === "quiz") {
                  setModalMessage(null);
                  setExamStarted(true);
                } else {
                  stopCamera();
                  setModalMessage(null);
                  navigate(`/courseContent/${courseId}`);
                }
              }}
              className="mt-4 bg-[#424242] hover:bg-[#607D8B] text-white px-4 py-2 rounded"
            >
              {modalMessage === "quiz" ? "Okay" : "Close"}
            </button>
          </div>
        </div>
      )}

      {examStarted && selectedQuiz && (
        <>
          <div className="flex justify-between items-center mb-5">
            <h1 className="text-2xl font-bold text-[#616161]">{selectedQuiz.quizName}</h1>
            <p className="text-lg text-red-500 font-semibold">Time Left: {formatTime(timeLeft)}</p>
          </div>

          <div className="space-y-8" ref={examRef}>
            {selectedQuiz.quizQuestions.map((question, idx) => (
              <div key={idx} className="bg-white border border-[#212121] p-5 rounded shadow-md">
                <h2 className="font-semibold text-lg mb-3 text-[#616161]">
                  {idx + 1}. {question.question}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {question.options.map((option, optIdx) => (
                    <div
                      key={optIdx}
                      onClick={() => handleOptionClick(idx, option)}
                      className={`cursor-pointer border p-3 rounded ${
                        answers[idx] === option
                          ? "bg-green-200"
                          : "bg-[#E0E0E0] hover:bg-[#78909C]"
                      }`}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => handleSubmit(false)}
            className="bg-[#424242] hover:bg-[#607D8B] text-white px-6 py-2 mt-5 rounded block ml-auto"
          >
            Submit Quiz
          </button>
        </>
      )}

      {!examStarted && !selectedQuiz && !isLoading && (
        <p className="text-center text-[#9E9E9E]">No quiz found with the given name.</p>
      )}

      <Toaster />
    </div>
  );
};

export default QuizPage;