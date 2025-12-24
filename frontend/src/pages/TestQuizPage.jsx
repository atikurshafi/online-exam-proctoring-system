import { Link, useNavigate, useParams } from 'react-router-dom';
import React, { useContext, useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { AuthContext } from '../providers/AuthProvider';
import toast, { Toaster } from 'react-hot-toast';
import useAxiosPublic from '../hooks/useAxiosPublic';
import QuizPage from './QuizPage';

const TestQuizPage = () => {
  const videoRef = useRef();
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();
  const [stream, setStream] = useState(null);
  const [loading, setLoading] = useState(true);
  const { courseId, quizName } = useParams();
  const { user } = useContext(AuthContext);
  const [showRegisterBtn, setShowRegisterBtn] = useState(false);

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

  const handleFormSubmit = (e) => {
    e.preventDefault();
    registerPerson();
  };

  const savePersonDescriptor = (person) => {
    axiosPublic.post('/verifyFace', person)
      .then((result) => {
        if (result.data.match) {
          console.log(result);
          navigate(`/quizTest/${courseId}/${quizName}`);
        } else {
          toast.error(result.data.message);
          console.log(result.data.message);
        }
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to save in database");
      });
  };

  const registerPerson = async () => {
    if (videoRef.current) {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        const { descriptor } = detection;
        const person = {
          email: user.email,
          descriptor: Array.from(descriptor),
        };
        savePersonDescriptor(person);
      } else {
        console.log('No face detected for registration.');
      }
    }
  };

  const detectFaceInRealTime = async () => {
    if (videoRef.current) {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
      if (detection) {
        setLoading(false);
      }
      setShowRegisterBtn(!!detection);
    }
  };

  useEffect(() => {
    startVideo();
    loadModels();
    const interval = setInterval(() => {
      detectFaceInRealTime();
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row items-center justify-center bg-[#E0E0E0] text-[#424242] p-4 lg:p-0">
      <div className="text-center bg-white p-8 rounded-xl shadow-lg">
        <h3 className="text-2xl font-bold mb-2 text-[#616161]">Please Wait</h3>
        <p className="text-[#9E9E9E] mb-4">To attend the Quiz, First Verify Yourself</p>

        <video
          ref={videoRef}
          autoPlay
          className="transform scale-x-[-1] border-4 border-[#212121] rounded-md"
          width="400"
          height="300"
        />

        {loading && (
          <p className="text-[#607D8B] text-lg mt-4">
            Please stay still and look at the screen
          </p>
        )}

        <form className="space-y-4 mt-4" onSubmit={handleFormSubmit}>
          {loading ? (
            <p className="text-[#424242] text-xl">Detecting person...</p>
          ) : (
            <button
              type="submit"
              className="w-full bg-[#424242] hover:bg-[#607D8B] text-white px-4 py-2 rounded-md transition duration-200"
            >
              Enter Exam
            </button>
          )}
        </form>
      </div>
      <Toaster />
    </div>
  );
};

export default TestQuizPage;
