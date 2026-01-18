"use client";

import Navigation from "@/components/Navigation";
import { BookOpen, Briefcase, MessageCircle } from "lucide-react";

export default function HomePage() {
  const navigate = (path) => {
    window.location.href = path;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Welcome to Kaksha
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your trusted partner in career guidance and professional
            development. We help students and professionals find their path to
            success.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <button
            onClick={() => navigate("/careers")}
            className="bg-white p-8 rounded-lg shadow-md hover:shadow-xl transition group text-left"
          >
            <div className="flex justify-center mb-4">
              <Briefcase
                className="text-[#1e40af] group-hover:scale-110 transition"
                size={48}
              />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3 text-center">
              Explore Careers
            </h2>
            <p className="text-gray-600 text-center">
              Discover various career paths with detailed information about
              requirements, salary ranges, and growth opportunities.
            </p>
          </button>

          <button
            onClick={() => navigate("/courses")}
            className="bg-white p-8 rounded-lg shadow-md hover:shadow-xl transition group text-left"
          >
            <div className="flex justify-center mb-4">
              <BookOpen
                className="text-[#1e40af] group-hover:scale-110 transition"
                size={48}
              />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3 text-center">
              Find Courses
            </h2>
            <p className="text-gray-600 text-center">
              Browse through our curated list of courses designed to help you
              build the skills you need for your dream career.
            </p>
          </button>

          <button
            onClick={() => navigate("/counseling")}
            className="bg-white p-8 rounded-lg shadow-md hover:shadow-xl transition group text-left"
          >
            <div className="flex justify-center mb-4">
              <MessageCircle
                className="text-[#1e40af] group-hover:scale-110 transition"
                size={48}
              />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3 text-center">
              Get Counseling
            </h2>
            <p className="text-gray-600 text-center">
              Connect with our expert counselors who will guide you through
              important career decisions and help plan your future.
            </p>
          </button>
        </div>

        {/* About Section */}
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">
            About Kaksha
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed max-w-4xl mx-auto">
            Kaksha is dedicated to empowering individuals with the knowledge and
            resources they need to make informed career decisions. Whether
            you're a student exploring options or a professional looking to
            switch careers, we provide comprehensive information, quality
            courses, and personalized counseling to help you succeed.
          </p>
        </div>
      </div>
    </div>
  );
}
