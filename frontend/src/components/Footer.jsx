import { BiSolidRightArrow } from "react-icons/bi";
import { FaLocationArrow, FaRegEnvelope } from "react-icons/fa";


const Footer = () => {
    return (
        <footer className="py-10 px-6 md:px-16 text-white" style={{ backgroundColor: "#212121" }}>
            <div className="flex flex-col md:flex-row justify-between items-start relative">
                
                {/* Centered Logo */}
                <div className="w-full text-center mb-10 md:mb-0 md:absolute md:left-1/2 md:transform md:-translate-x-1/2">
                    <div className="flex flex-col items-center">
                        <div className="text-5xl font-bold">
                            <span className="text-red-500">Proctor</span> X
                        </div>
                        <p className="text-2xl font-light text-red-500 mt-2">
                            Online exam Platform
                        </p>
                    </div>
                </div>

                {/* Right-Aligned Contact Section */}
                <div className="w-full md:w-auto md:ml-auto text-right">
                    <p className="text-2xl mb-4">Contact Us</p>
                    <div className="space-y-4">
                        <div className="flex justify-end items-center gap-4">
                            <FaRegEnvelope className="text-red-500" />
                            <div className="flex flex-col items-end">
                                <a className="text-base hover:underline" href="">
                                    support@ProctorX.com
                                </a>
                                <a className="text-base hover:underline" href="">
                                    helpdesk@ProctorX.com
                                </a>
                            </div>
                        </div>
                        <div className="flex justify-end items-center gap-4">
                            <FaLocationArrow className="text-red-500" />
                            <div className="flex flex-col items-end">
                                <p className="text-base">Section:10, Block:A, Lane:5</p>
                                <p className="text-base">Dhaka-1216, Bangladesh</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Centered Copyright */}
            <div className="mt-10 text-center text-sm text-gray-400">
                Â© 2024 - All rights reserved by{" "}
                <span className="text-red-500">Online Exam Org.</span>
            </div>
        </footer>
    );
};

export default Footer;