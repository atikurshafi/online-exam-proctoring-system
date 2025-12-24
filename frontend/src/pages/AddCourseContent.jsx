import React, { useState } from "react";
import axios from "axios";
import useAxiosPublic from "../hooks/useAxiosPublic";
import { useNavigate, useParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

const AddCourseContent = () => {
  const cloudName = import.meta.env.VITE_cloudinaryCloudName;
  const uploadPreset = import.meta.env.VITE_cloudinaryUploadPreset;
  const axiosPublic = useAxiosPublic();
  const { id } = useParams();
  const navigate = useNavigate();
  const [lectures, setLectures] = useState([
    { lectureName: "", fileUrl: "" },
  ]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (index, field, value) => {
    const updatedLectures = [...lectures];
    updatedLectures[index][field] = value;
    setLectures(updatedLectures);
  };

  const handleFileUpload = async (file, index) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
        formData
      );

      const updatedLectures = [...lectures];
      updatedLectures[index].fileUrl = response.data.secure_url;
      setLectures(updatedLectures);
    } catch (error) {
      console.error("File upload failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLecture = () => {
    setLectures([...lectures, { lectureName: "", fileUrl: "" }]);
  };

  const handleSubmit = async () => {
    if (lectures.some((lecture) => !lecture.fileUrl)) {
      alert("Please wait until all files are uploaded.");
      return;
    }
    try {
      setLoading(true);
      const result = await axiosPublic.post(`addCourseContent/${id}`, {
        lectures,
      });
      toast.success("Course content added successfully!");
      navigate(`/courseDetails/${id}`);
    } catch (error) {
      console.error("Error submitting course content:", error);
      toast.error("Error submitting course content");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#E0E0E0] min-h-screen">
      <p className="text-center text-2xl font-bold p-4 bg-gradient-to-br from-[#607D8B] to-[#424242] text-white">
        Add New Course Content
      </p>

      {lectures.map((lecture, index) => (
        <div key={index} className="lecture-input flex justify-center my-5 gap-6">
          <div>
            <label
              htmlFor={`lectureName-${index}`}
              className="block mb-2 text-sm font-medium text-[#616161]"
            >
              Enter Lecture Name
            </label>
            <input
              type="text"
              placeholder="Lecture Name"
              value={lecture.lectureName}
              onChange={(e) =>
                handleInputChange(index, "lectureName", e.target.value)
              }
              id={`lectureName-${index}`}
              className="shadow-sm bg-white border border-[#212121] text-[#424242] text-sm rounded-lg focus:ring-[#607D8B] focus:border-[#607D8B] block w-full p-2.5"
              required
            />
          </div>

          <div>
            <label
              htmlFor={`courseOutline-${index}`}
              className="block mb-2 text-sm font-medium text-[#616161]"
            >
              Upload Lecture Content
            </label>
            <input
              type="file"
              onChange={(e) => handleFileUpload(e.target.files[0], index)}
              required
              className="block w-full text-sm text-[#424242] border border-[#212121] rounded-lg cursor-pointer bg-white focus:outline-none"
              id={`courseOutline-${index}`}
            />
          </div>
        </div>
      ))}

      <div className="flex justify-center gap-6">
        <button
          onClick={handleAddLecture}
          type="button"
          className="my-5 text-white bg-[#607D8B] hover:bg-[#78909C] focus:ring-4 focus:outline-none focus:ring-[#9E9E9E] font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
        >
          + Add Lecture
        </button>
        <button
          onClick={handleSubmit}
          type="button"
          disabled={loading}
          className={`my-5 ${
            loading
              ? "bg-[#9E9E9E]"
              : "bg-[#424242] hover:bg-[#212121]"
          } text-white focus:ring-4 focus:outline-none focus:ring-[#78909C] font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2`}
        >
          {loading ? "Uploading..." : "Submit"}
        </button>
      </div>
      <Toaster />
    </div>
  );
};

export default AddCourseContent;
