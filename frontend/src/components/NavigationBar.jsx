import { Avatar, Dropdown, Navbar } from 'flowbite-react';
import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../providers/AuthProvider';
import toast, { Toaster } from 'react-hot-toast';
import useUserFaceData from '../hooks/useUserFaceData';

const NavigationBar = () => {
    const { user, logOut } = useContext(AuthContext);
    const [isLoading, faceData, refetch] = useUserFaceData();
    !isLoading && console.log(faceData);

    useEffect(() => {
        if (user) {
            refetch();
        }
    }, [user]);

    const handleLogOut = () => {
        try {
            logOut();
            refetch();
            toast.success('Log out Successful');
        } catch (error) {
            toast.error('LogOut Failed');
            console.log(error.message);
        }
    };

    return (
        <Navbar fluid rounded className="bg-gray-900 text-white">
            <Navbar.Brand href="/">
                <div className="font-semibold text-2xl">
                    <span className="text-red-500">PROCTOR</span> X 
                </div>
            </Navbar.Brand>

            {user ? (
                <div className="flex items-center space-x-4 md:order-2">
                    <Dropdown arrowIcon={false} inline label={<Avatar alt="User settings" img={user.photoURL} rounded />} >
                        <Dropdown.Header>
                            <span className="block text-sm">{user.displayName}</span>
                            <span className="block truncate text-sm font-medium">{user.email}</span>
                        </Dropdown.Header>
                        <Dropdown.Item>
                            <Link to={'/sideBar'} className="text-gray-900 hover:bg-gray-200">Dashboard</Link>
                        </Dropdown.Item>
                        <Dropdown.Item>
                            <Link to={'/allCourses'} className="text-gray-900 hover:bg-gray-200">Courses</Link>
                        </Dropdown.Item>
                        {faceData.role === 'teacher' && (
                            <Dropdown.Item>
                                <Link to={'/addCourse'} className="text-gray-900 hover:bg-gray-200">Add Course</Link>
                            </Dropdown.Item>
                        )}
                        <Dropdown.Divider />
                        <Dropdown.Item onClick={handleLogOut} className="text-red-600 hover:bg-gray-200">Sign out</Dropdown.Item>
                    </Dropdown>
                    <Navbar.Toggle />
                </div>
            ) : (
                <div className="flex md:order-2">
                    <Link to={'/login'}>
                    <button
                        type="button"
                            className="text-white bg-gray-600 hover:bg-gray-700 focus:ring-4 focus:outline-none focus:ring-gray-300 dark:focus:ring-gray-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
                >
                         Sign In
                    </button>

                    </Link>
                </div>
            )}

            <Navbar.Collapse>
                <div className="flex space-x-6">
                    <Link to={'/'} className="text-white hover:text-gray-300">Home</Link>
                    <Link to={'/sideBar'} className="text-white hover:text-gray-300">Dashboard</Link>
                    <Link to={'/allCourses'} className="text-white hover:text-gray-300">Courses</Link>
                    {faceData.role === 'teacher' && (
                        <Link to={'/addCourse'} className="text-white hover:text-gray-300">Add Course</Link>
                    )}
                </div>
            </Navbar.Collapse>
            <Toaster />
        </Navbar>
    );
};

export default NavigationBar;
