import React, { useContext, useState } from 'react';
import useCourseDetails from '../hooks/useCourseDetails';
import { Link, useParams } from 'react-router-dom';
import { BsPersonWorkspace, BsGlobe } from "react-icons/bs";
import { PiClockCountdownBold } from "react-icons/pi";
import { AuthContext } from '../providers/AuthProvider';

const CourseDetails = () => {
  const { id } = useParams();
  const [isLoading, courseDetails, refetch] = useCourseDetails(id);
  const { user } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState("Overview");

  const renderTabContent = () => {
    switch (activeTab) {
      case "Overview":
        return (
          <div>
            <h2 className='text-2xl font-bold text-[#616161]'>Course Description</h2>
            <p className="p-4 text-[#424242]">{courseDetails.courseDescription}</p>
            <h2 className='text-2xl font-bold text-[#616161]'>What you will learn</h2>
            <p className="p-4 text-[#424242]">{courseDetails.learningOutcome}</p>
          </div>
        );
      case "Curriculumn":
        return (
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-2 text-[#616161]">Course Curriculum</h3>
            <iframe
              src={
                courseDetails.courseOutlineFileURL.endsWith(".docx")
                  ? `https://docs.google.com/gview?url=${courseDetails.courseOutlineFileURL}&embedded=true`
                  : courseDetails.courseOutlineFileURL
              }
              width="100%"
              height="600px"
              className="border border-[#212121]"
              allow="autoplay"
              title="Course Curriculum"
            ></iframe>
          </div>
        );
      case "Instructor":
        return (
          <div className="p-4 text-[#424242]">
            <p><strong>Instructor Name:</strong> {courseDetails.instructorName}</p>
            <p>Details about the instructor go here.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    !isLoading &&
    <div className="min-h-screen bg-[#E0E0E0]">
      <div className="min-h-64 bg-[#E0E0E0]">
        <p className="max-w-screen-md ml-5 md:ml-[20%] pt-5 md:pt-[6%] text-3xl font-bold text-[#212121]">
          {courseDetails.courseName}
        </p>
        <div className="ml-5 md:ml-[20%] pt-5 flex flex-col md:flex-row gap-4 text-[#607D8B]">
          <span className="flex items-center gap-2">
            <BsPersonWorkspace className="text-[#78909C] text-xl" /> {courseDetails.instructorName} |
          </span>
          <span className="flex items-center gap-2">
            <BsGlobe className="text-[#78909C] text-xl" /> Department: {courseDetails.deptName} |
          </span>
          <span className="flex items-center gap-2">
            <PiClockCountdownBold className="text-[#78909C] text-xl" /> Credit: {courseDetails.creditCount}
          </span>
        </div>

        <div className='ml-5 md:ml-[20%]'>
          {(user.email === courseDetails.instructorEmail) ? (
            <div>
              <Link to={`/courseContent/${courseDetails._id}`}>
                <button className="my-5 text-white bg-[#424242] hover:bg-[#212121] focus:ring-4 focus:outline-none focus:ring-[#9E9E9E] font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Explore Contents</button>
              </Link>
              <Link to={`/addCourseContent/${courseDetails._id}`}>
                <button className="my-5 text-white bg-[#607D8B] hover:bg-[#78909C] focus:ring-4 focus:outline-none focus:ring-[#9E9E9E] font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Add Content</button>
              </Link>
              <Link to={`/createQuiz/${courseDetails._id}`}>
                <button className="my-5 text-white bg-[#607D8B] hover:bg-[#78909C] focus:ring-4 focus:outline-none focus:ring-[#9E9E9E] font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Create Quiz</button>
              </Link>
            </div>
          ) : (
            <Link to={`/courseContent/${courseDetails._id}`}>
              <button className="my-5 text-white bg-[#424242] hover:bg-[#212121] focus:ring-4 focus:outline-none focus:ring-[#9E9E9E] font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Explore Contents</button>
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="text-sm font-medium text-center text-[#9E9E9E] border-b border-[#212121]">
        <ul className="flex flex-wrap -mb-px">
          {["Overview", "Curriculumn", "Instructor"].map((tab) => (
            <li key={tab} className="me-2">
              <button
                onClick={() => setActiveTab(tab)}
                className={`inline-block p-4 rounded-t-lg ${
                  activeTab === tab
                    ? "text-[#607D8B] border-b-2 border-[#607D8B]"
                    : "text-[#9E9E9E] hover:text-[#607D8B] hover:border-[#9E9E9E]"
                }`}
              >
                {tab}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Tab Content */}
      <div className="bg-[#E0E0E0] p-4">{renderTabContent()}</div>
    </div>
  );
};

export default CourseDetails;