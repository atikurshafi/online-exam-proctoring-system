import { useState } from "react";
import useAxiosPublic from "../hooks/useAxiosPublic";
import { useNavigate, useParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

const QuizCreatePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const axiosPublic = useAxiosPublic();

  const [quizName, setQuizName] = useState("");
  const [questions, setQuestions] = useState([]);
  const [questionType, setQuestionType] = useState("mcq");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [normalAnswer, setNormalAnswer] = useState("");

  const handleAddQuestion = () => {
    const newQuestion =
      questionType === "mcq"
        ? {
            type: "mcq",
            question,
            options,
            correctAnswer,
          }
        : {
            type: "normal",
            question,
            answer: normalAnswer,
          };
    setQuestions([...questions, newQuestion]);
    setQuestion("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer("");
    setNormalAnswer("");
  };

  const handleSubmit = async () => {
    const quizObject = {
      quizName,
      quizQuestions: questions,
    };

    try {
      await axiosPublic.post(`/createQuiz/${id}`, quizObject);
      toast.success("Quiz saved successfully!");
      setQuizName("");
      setQuestions([]);
      navigate(`/courseDetails/${id}`);
    } catch (error) {
      console.error("Error saving quiz:", error);
      toast.error("Failed to save quiz.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-600">
      <div className="p-6 max-w-screen-md w-full bg-[#E0E0E0] rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-5 text-[#424242]">Add Quiz</h1>

        <div className="mb-4">
          <label className="block text-sm font-medium text-[#616161]">Quiz Name</label>
          <input
            type="text"
            value={quizName}
            required
            onChange={(e) => setQuizName(e.target.value)}
            className="mt-1 block w-full border-[#212121] rounded-md shadow-sm focus:ring-[#607D8B] focus:border-[#607D8B] sm:text-sm"
            placeholder="Enter quiz name"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-[#616161]">Question Type</label>
          <select
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value)}
            className="mt-1 block w-full border-[#212121] rounded-md shadow-sm focus:ring-[#607D8B] focus:border-[#607D8B] sm:text-sm"
          >
            <option value="mcq">MCQ</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-[#616161]">Question</label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="mt-1 block w-full border-[#212121] rounded-md shadow-sm focus:ring-[#607D8B] focus:border-[#607D8B] sm:text-sm"
            rows="3"
          ></textarea>
        </div>

        {questionType === "mcq" && (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#616161]">Options</label>
              {options.map((option, index) => (
                <input
                  key={index}
                  type="text"
                  value={option}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((opt, i) => (i === index ? e.target.value : opt))
                    )
                  }
                  placeholder={`Option ${index + 1}`}
                  className="mt-1 block w-full border-[#212121] rounded-md shadow-sm focus:ring-[#607D8B] focus:border-[#607D8B] sm:text-sm mb-2"
                />
              ))}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-[#616161]">Correct Answer</label>
              <input
                type="text"
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                className="mt-1 block w-full border-[#212121] rounded-md shadow-sm focus:ring-[#607D8B] focus:border-[#607D8B] sm:text-sm"
              />
            </div>
          </>
        )}

        <button
          onClick={handleAddQuestion}
          className="px-4 py-2 bg-[#424242] text-white rounded-md shadow-md hover:bg-[#78909C]"
        >
          Add Question
        </button>

        <div className="mt-5">
          <h2 className="text-xl font-bold mb-2 text-[#424242]">Preview</h2>
          {questions.map((q, index) => (
            <div
              key={index}
              className="border border-[#212121] p-3 mb-2 rounded-md bg-white"
            >
              <p className="font-bold text-[#424242]">{q.question}</p>
              {q.type === "mcq" && (
                <ul className="list-disc pl-5 text-[#616161]">
                  {q.options.map((opt, i) => (
                    <li key={i}>{opt}</li>
                  ))}
                </ul>
              )}
              {q.type === "normal" && (
                <p className="text-[#616161]">Answer: {q.answer}</p>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          className="mt-5 px-4 py-2 bg-[#424242] text-white rounded-md shadow-md hover:bg-[#607D8B]"
        >
          Save Quiz
        </button>
      </div>
      <Toaster />
    </div>
  );
};

export default QuizCreatePage;