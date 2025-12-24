import React, { useEffect, useState } from 'react';
import NavigationBar from '../components/NavigationBar';
import SearchBar from '../components/SearchBar';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import axios from 'axios';

const HomePage = () => {
    const [courseCount, setCourseCount] = useState(0);
    const [studentCount, setStudentCount] = useState(0);
    const [teacherCount, setTeacherCount] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [usersRes, coursesRes] = await Promise.all([
                    axios.get('http://localhost:5000/getUsers', { withCredentials: true }),
                    axios.get('http://localhost:5000/getAllCourses', { withCredentials: true })
                ]);

                const users = usersRes.data;
                const courses = coursesRes.data;

                const students = users.filter(user => user.role === 'student').length;
                const teachers = users.filter(user => user.role === 'teacher').length;

                setStudentCount(students);
                setTeacherCount(teachers);
                setCourseCount(courses.length);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="min-h-screen bg-cover bg-no-repeat bg-center bg-[url('https://plus.unsplash.com/premium_vector-1711987474646-9491260b0395?q=80&w=1940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')]">
            <div className="pt-40 px-4 md:px-0">
                <SearchBar />
            </div>

            <h2 className="text-center text-2xl md:text-3xl font-bold text-black mt-10 drop-shadow-md">
                We have the largest collection of courses
            </h2>

            <div className="flex justify-center mt-6">
                <Link 
                    to={'/allCourses'} 
                    className="text-lg md:text-xl bg-blue-600 hover:bg-blue-700 transition-colors duration-300 px-6 py-2 text-white rounded-lg shadow-lg"
                >
                    View all courses
                </Link>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-around py-16 px-6 md:px-20 gap-8 text-white">
                <div className="bg-white/30 backdrop-blur-md rounded-xl p-6 border-t-4 border-green-500 text-center shadow-xl w-52">
                    <h2 className="text-4xl font-extrabold text-green-700">{courseCount}</h2>
                    <p className="text-lg mt-2">Courses</p>
                </div>
                <div className="bg-white/30 backdrop-blur-md rounded-xl p-6 border-t-4 border-green-500 text-center shadow-xl w-52">
                    <h2 className="text-4xl font-extrabold text-green-700">{studentCount}</h2>
                    <p className="text-lg mt-2">Students</p>
                </div>
                <div className="bg-white/30 backdrop-blur-md rounded-xl p-6 border-t-4 border-green-500 text-center shadow-xl w-52">
                    <h2 className="text-4xl font-extrabold text-green-700">{teacherCount}</h2>
                    <p className="text-lg mt-2">Teachers</p>
                </div>
            </div>
            
            
        </div>
    );
};

export default HomePage;
