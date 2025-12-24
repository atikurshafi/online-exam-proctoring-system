import { Link, useNavigate } from 'react-router-dom';
import React, { useContext, useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { AuthContext } from '../providers/AuthProvider';
import toast, { Toaster } from 'react-hot-toast';
import useAxiosPublic from '../hooks/useAxiosPublic';

const SignUp = () => {
    const videoRef = useRef();
    const axiosPublic = useAxiosPublic();
    const navigate = useNavigate();
    const [stream, setStream] = useState(null);
    const [loading, setLoading] = useState(true);
    const [imgLoading, setImgLoading] = useState(true);
    const [name, setName] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [studentId, setStudentId] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const { setMongoDBUser } = useContext(AuthContext);
    const imageHostingKey = import.meta.env.VITE_imageHostingKey;
    const imageHostingApi = `https://api.imgbb.com/1/upload?key=${imageHostingKey}`;
    const [showRegisterBtn, setShowRegisterBtn] = useState(false);

    const loadModels = async () => {
        const MODEL_URL = '/models';
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
        await faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL);
    };

    const startVideo = () => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then((mediaStream) => {
                videoRef.current.srcObject = mediaStream;
                setStream(mediaStream); // Store the MediaStream for later
            })
            .catch((err) => console.error(err));
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            setStream(null); // Clear the stream from state
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append("image", file); // 'file' is the expected key for the file

            try {
                const result = await axiosPublic.post(imageHostingApi, formData, {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                });

                const image = result.data.data.display_url;
                setImageUrl(image);
                setImgLoading(false);
                console.log("Uploaded image URL:", image);
            } catch (error) {
                console.error("Error uploading file:", error.response?.data || error.message);
            }
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        registerPerson();
    };

    const savePersonDescriptor = (person) => {
        axiosPublic.post('/addUser', person)
            .then((result) => {
                if (result.data.insertedId) {
                    // User successfully created in MongoDB
                    // Set user in AuthContext and navigate
                    setMongoDBUser(person);
                    toast.success('Successfully Registered');
                    stopCamera();
                    navigate('/allCourses');
                } else {
                    toast.error(result.data.message);
                    console.log(result.data.message);
                }
            })
            .catch((error) => {
                console.log(error);
                toast.error("failed to save in database");
            });
    };

    const registerPerson = async () => {
        if (videoRef.current) {
            // Detect the face and get the descriptor
            const detection = await faceapi
                .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (detection) {
                const { descriptor } = detection;

                // Save the descriptor along with a name or ID of the person
                const person = {
                    name: name, // You can use input fields to get this value
                    Id: studentId,
                    email: email,
                    password: password,
                    descriptor: Array.from(descriptor), // Convert to array to save as JSON
                    role: role,
                    courses: [],
                    results: [],
                    imageUrl: imageUrl
                };

                // Save this data to a backend or local storage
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
            setShowRegisterBtn(!!detection); // Update faceDetected state based on detection result
        }
    };

    useEffect(() => {
        startVideo();
        loadModels();
        const interval = setInterval(() => {
            detectFaceInRealTime();
        }, 500);

        return () => clearInterval(interval); // Clean up interval on component unmount
    }, []);

    return (
        <div className="min-h-screen flex flex-col lg:flex-row items-center justify-center bg-gray-600 p-8">
            {/* Left Side: Video Stream */}
            <div className="lg:w-3/5 w-full h-full lg:h-[800px] bg-cover bg-center text-white p-8 lg:rounded-lg shadow-lg flex flex-col items-center justify-center">
                <div className="text-center">
                    <h3 className="text-2xl font-bold mb-2">Welcome!</h3>
                    <p className="text-gray-200">Please sign up to create an account.</p>
                    <video
                        ref={videoRef}
                        autoPlay
                        className="transform scale-x-[-1] border-2 w-96 h-72 mx-auto mb-4"
                        width="400"
                        height="300"
                    />
                    {loading && <div>
                        <p className='text-white text-xl'>Please stay still and look at the camera properly. Detecting...</p>
                    </div>}
                </div>
            </div>

            {/* Right Side: Form Section */}
            <div className="lg:w-2/5 w-full bg-white p-8 rounded-lg shadow-lg mt-8 lg:mt-0 flex flex-col justify-center">
                <form className="space-y-4" onSubmit={handleFormSubmit}>
                    <h3 className="text-xl text-center font-bold text-gray-800 mb-4">Sign Up</h3>
                    <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="text"
                        name="studentId"
                        placeholder="Your Unique ID"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <select
                        required
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="teacher">Teacher</option>
                        <option value="student">Student</option>
                    </select>

                    <input
                        required
                        onChange={handleFileChange}
                        className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50"
                        id="file_input"
                        type="file"
                    />

                    {loading ? (
                        <p className='text-black text-xl'>Detecting person...</p>
                    ) : (
                        <button
                            type="submit"
                            disabled={imgLoading}
                            className={`my-5 ${imgLoading ? "bg-gray-400" : "bg-gradient-to-r from-green-400 to-green-500 text-white hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-green-300"}`}
                        >
                            {imgLoading ? "Complete fields..." : "Sign Up"}
                        </button>
                    )}
                    <p className="text-center text-gray-700">
                        Already have an account?{" "}
                        <Link to="/login" className="text-blue-500 hover:underline">Log In</Link>
                    </p>
                </form>
            </div>

            <Toaster />
        </div>
    );
};

export default SignUp;
