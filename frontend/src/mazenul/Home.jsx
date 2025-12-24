
import React from "react";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="flex-1 bg-gray-100 p-6 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Learn Live</h1>
      <div className="bg-white shadow rounded p-4">
        <h2 className="text-xl font-semibold mb-2">Welcome Module</h2>
        <ul>
          <li className="py-2 border-b">
            <Link to="welcome" className="text-blue-500">Welcome</Link>
          </li>
          <li className="py-2">
            <Link to="classRoom" className="text-blue-500">Virtual Classroom Link</Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Home;


