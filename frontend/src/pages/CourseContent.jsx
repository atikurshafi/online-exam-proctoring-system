import { Drawer, Sidebar } from "flowbite-react";
import { useState } from "react";
import { IoMdArrowDropright } from "react-icons/io";
import { HiClipboard } from "react-icons/hi";
import { useNavigate, useParams } from "react-router-dom";
import useCourseContent from "../hooks/useCourseContent";

const CourseContent = () => {
  const { id } = useParams(); // Get course ID from URL parameters
  const [isLoading, courseContents] = useCourseContent(id); // Fetch course contents
  const navigate = useNavigate(); // Navigate to another route
  const [pdfLink, setPdfLink] = useState(null); // State for selected PDF file link
  const [isOpen, setIsOpen] = useState(true); // State to control sidebar drawer visibility

  // Handle drawer close
  const handleClose = () => setIsOpen(false);

  // Handle content selection for display
  const handleContentSelection = (fileLink) => {
    setPdfLink(fileLink);
  };

  return (
    <div className="relative">
      {/* Toggle button to open the drawer */}
      <div className="flex min-h-[50vh] items-center justify-start z-10 absolute">
        <button
          className="h-32 w-8 bg-slate-100"
          onClick={() => setIsOpen(true)}
        >
          <IoMdArrowDropright className="text-3xl text-blue-700" />
        </button>
      </div>

      {/* Drawer for displaying course contents */}
      <Drawer open={isOpen} onClose={handleClose}>
        <Drawer.Header title="Contents" />
        <Drawer.Items>
          <Sidebar aria-label="Course Content Sidebar" className="[&>div]:bg-transparent [&>div]:p-0">
            <div className="flex h-full flex-col justify-between py-2">
              <Sidebar.Items>
                <Sidebar.ItemGroup>
                  {/* Display lecture contents */}
                  {!isLoading && courseContents?.lectures ? (
                    courseContents.lectures.map((lecture, idx) => (
                      <Sidebar.Item
                        className="cursor-pointer"
                        onClick={() => handleContentSelection(lecture.fileUrl)}
                        key={idx}
                        icon={HiClipboard}
                      >
                        {lecture?.lectureName}
                      </Sidebar.Item>
                    ))
                  ) : (
                    <Sidebar.Item icon={HiClipboard}>Loading...</Sidebar.Item>
                  )}
                </Sidebar.ItemGroup>

                <Sidebar.ItemGroup>
                  <Drawer.Header title="Quiz" />
                  {/* Display quizzes */}
                  {!isLoading && courseContents?.quizes ? (
                    courseContents.quizes.map((quiz, idx) => (
                      <Sidebar.Item
                        className="cursor-pointer"
                        onClick={() => navigate(`/quiz/${id}/${quiz?.quizName}`)}
                        key={idx}
                        icon={HiClipboard}
                      >
                        {quiz?.quizName}
                      </Sidebar.Item>
                    ))
                  ) : (
                    <Sidebar.Item icon={HiClipboard}>No Quiz Yet</Sidebar.Item>
                  )}
                </Sidebar.ItemGroup>
              </Sidebar.Items>
            </div>
          </Sidebar>
        </Drawer.Items>
      </Drawer>

      {/* Display selected content in iframe */}
      <div>
        {!isLoading && !pdfLink && courseContents?.lectures?.length > 0 ? (
          <iframe
            src={
              courseContents.lectures[0].fileUrl.endsWith(".docx")
                ? `https://docs.google.com/gview?url=${courseContents.lectures[0].fileUrl}&embedded=true`
                : courseContents.lectures[0].fileUrl
            }
            width="100%"
            height="100%"
            className="border min-h-screen"
            allow="autoplay"
            title="Course Curriculum"
          ></iframe>
        ) : !isLoading && pdfLink ? (
          <iframe
            src={
              pdfLink.endsWith(".docx")
                ? `https://docs.google.com/gview?url=${pdfLink}&embedded=true`
                : pdfLink
            }
            width="100%"
            height="100%"
            className="border min-h-screen"
            allow="autoplay"
            title="Course Curriculum"
          ></iframe>
        ) : (
          <div>
            <p>Loading or No Lecture Available...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseContent;