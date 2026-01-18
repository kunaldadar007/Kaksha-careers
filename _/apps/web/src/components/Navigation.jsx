"use client";

import { GraduationCap } from "lucide-react";

export default function Navigation() {
  const navigate = (path) => {
    window.location.href = path;
  };

  return (
    <nav className="bg-[#1e40af] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => navigate("/")}
            className="flex items-center space-x-2 text-xl font-bold hover:opacity-80 transition"
          >
            <GraduationCap size={32} />
            <span>Kaksha</span>
          </button>
          <div className="flex space-x-1 sm:space-x-4">
            <button
              onClick={() => navigate("/")}
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-[#1e3a8a] transition"
            >
              Home
            </button>
            <button
              onClick={() => navigate("/careers")}
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-[#1e3a8a] transition"
            >
              Careers
            </button>
            <button
              onClick={() => navigate("/courses")}
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-[#1e3a8a] transition"
            >
              Courses
            </button>
            <button
              onClick={() => navigate("/counseling")}
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-[#1e3a8a] transition"
            >
              Counseling
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
