import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

const FaceCheck = ({ modalMessage, setPersonIdenified, expectedDescriptor }) => {
    const videoRef = useRef();
    const [stream, setStream] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadModels = async () => {
        const MODEL_URL = './models';
        try {
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
                faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
                faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
            ]);
        } catch (error) {
            console.error("Error loading models:", error);
        }
    };

    const startVideo = () => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then((mediaStream) => {
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                    setStream(mediaStream);
                } else {
                    console.error("Video element is not ready.");
                }
            })
            .catch((err) => console.error(err));
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            setStream(null);
        }
    };

    const isExpectedPerson = (detectedDescriptor) => {
        const distance = faceapi.euclideanDistance(detectedDescriptor, expectedDescriptor);
        return distance < 0.6; // Adjust threshold as needed
    };

    const detectFaceInRealTime = async () => {
        if (videoRef.current) {
            const detection = await faceapi
                .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();
            if (detection) {
                const { descriptor } = detection;
                if (isExpectedPerson(descriptor)) {
                    setLoading(false);
                    setPersonIdenified(true);
                } else {
                    console.log("Unexpected person detected!");
                    stopCamera(); // Stop camera if person is not identified
                }
            }
        }
    };

    useEffect(() => {
        if (!modalMessage) {
            startVideo();
            loadModels();
        }
        const interval = setInterval(() => {
            if (!modalMessage) {
                detectFaceInRealTime();
            }
        }, 12000); // Run detection every 12 seconds

        return () => clearInterval(interval);
    }, [modalMessage]);

    return (
        <div>
            {!modalMessage && (
                <div className="face-check-container">
                    <div className="text-right">
                        <h3 className="title">Please Wait!</h3>
                        <p className="message">You can continue the exam after face recognition is successful.</p>
                        <video
                            ref={videoRef}
                            autoPlay
                            className="video-element"
                            width="400"
                            height="400"
                        />
                        {loading && (
                            <div>
                                <p className="loading-text">
                                    Please stay still and look <br /> at the camera properly <br /> Detecting...
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FaceCheck;
