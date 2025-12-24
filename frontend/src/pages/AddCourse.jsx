import React, { useState } from 'react';
import useAxiosPublic from '../hooks/useAxiosPublic';
import toast, { Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AddCourse = () => {
    const axiosPublic = useAxiosPublic();
    const navigate = useNavigate();
    const [imgLoading, setImgLoading] = useState(true);
    const [fileLoading, setFileLoading] = useState(true);
    const [courseImageURL, setCourseImageURL] = useState(null);
    const [courseOutlineFileURL, setCourseOutlineFileURL] = useState(null);

    const imageHostingKey = import.meta.env.VITE_imageHostingKey;
    const imageHostingApi = `https://api.imgbb.com/1/upload?key=${imageHostingKey}`;
    const cloudName = import.meta.env.VITE_cloudinaryCloudName;
    const uploadPreset = import.meta.env.VITE_cloudinaryUploadPreset;

    const handleImageChange = async (e) => {
        const courseImage = e.target.files[0];
        if (courseImage) {
            const courseImageData = new FormData();
            courseImageData.append('image', courseImage);
            try {
                const result = await axiosPublic.post(imageHostingApi, courseImageData, {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                });
                const image = result.data.data.display_url;
                setCourseImageURL(image);
                setImgLoading(false);
            } catch (error) {
                console.error("Error uploading image:", error.response?.data || error.message);
            }
        }
    };

    const handleFileChange = async (e) => {
        const courseOutline = e.target.files[0];
        if (courseOutline) {
            const courseOutlineData = new FormData();
            courseOutlineData.append('file', courseOutline);
            courseOutlineData.append('cloud_name', cloudName);
            courseOutlineData.append('upload_preset', uploadPreset);
            try {
                const result = await axiosPublic.post(`https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`, courseOutlineData);
                const fileURL = result.data.url;
                setCourseOutlineFileURL(fileURL);
                setFileLoading(false);
            } catch (error) {
                console.error("Error uploading file:", error.response?.data || error.message);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const courseData = {
            courseCode: e.target.courseCode.value,
            courseName: e.target.courseName.value,
            deptName: e.target.deptName.value,
            instructorName: e.target.instructorName.value,
            instructorEmail: e.target.instructorEmail.value,
            creditCount: e.target.creditCount.value,
            courseDescription: e.target.courseDescription.value,
            learningOutcome: e.target.learningOutcome.value,
            courseImageURL,
            courseOutlineFileURL
        };

        axiosPublic.post('/addCourse', courseData)
            .then((result) => {
                if (result.data.insertedId) {
                    toast.success('Successfully added course');
                    navigate('/allCourses');
                }
            })
            .catch((error) => {
                toast.error('Failed to add course');
                console.error(error);
            });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#E0E0E0]">
            <div className="w-full max-w-5xl px-6 py-10 bg-white shadow-lg rounded-lg">
                <p className="text-center text-2xl font-bold p-4 text-[#424242] border-b border-[#212121]">Add New Course</p>

                <form onSubmit={handleSubmit} className="py-8">
                    <div className="flex flex-col md:flex-row gap-8 justify-center">
                        <div className="w-full md:w-1/2">
                            <InputField label="Enter Course Code" id="courseCode" type="text" />
                            <InputField label="Course Name" id="courseName" type="text" />
                            <InputField label="Department Name" id="deptName" type="text" />
                            <InputField label="Instructor Name" id="instructorName" type="text" />
                            <InputField label="Instructor Email" id="instructorEmail" type="email" />
                        </div>
                        <div className="w-full md:w-1/2">
                            <InputField label="Enter Course Credit" id="creditCount" type="number" />
                            <InputField label="Enter Course Description" id="courseDescription" type="text" />
                            <InputField label="Enter Learning Outcome" id="learningOutcome" type="text" />

                            <FileInput
                                label="Upload Course Image"
                                id="courseImage"
                                onChange={handleImageChange}
                            />

                            <FileInput
                                label="Upload Course Outline"
                                id="courseOutline"
                                onChange={handleFileChange}
                            />
                        </div>
                    </div>

                    <div className="flex justify-center mt-6">
                        <button
                            type="submit"
                            disabled={imgLoading || fileLoading}
                            className={`${
                                (imgLoading || fileLoading) ? 'opacity-50 cursor-not-allowed' : ''
                            } bg-[#424242] hover:bg-[#607D8B] text-white font-semibold py-2 px-6 rounded-lg transition duration-200`}
                        >
                            Submit
                        </button>
                    </div>
                </form>
            </div>
            <Toaster />
        </div>
    );
};

const InputField = ({ label, id, type }) => (
    <div className="mb-5">
        <label htmlFor={id} className="block mb-2 text-sm font-medium text-[#616161]">{label}</label>
        <input
            type={type}
            id={id}
            className="shadow-sm bg-[#F5F5F5] border border-[#BDBDBD] text-[#424242] text-sm rounded-lg focus:ring-[#78909C] focus:border-[#78909C] block w-full p-2.5"
            required
        />
    </div>
);

const FileInput = ({ label, id, onChange }) => (
    <div className="mb-5">
        <label htmlFor={id} className="block mb-2 text-sm font-medium text-[#616161]">{label}</label>
        <input
            type="file"
            id={id}
            onChange={onChange}
            required
            className="block w-full text-sm text-[#424242] border border-[#BDBDBD] rounded-lg cursor-pointer bg-[#F5F5F5] focus:outline-none"
        />
    </div>
);

export default AddCourse;