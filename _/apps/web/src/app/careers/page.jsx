"use client";

import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { Briefcase, Plus, Search, Edit2, Trash2, X } from "lucide-react";

export default function CareersPage() {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCareer, setEditingCareer] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requirements: "",
    salary_range: "",
  });

  useEffect(() => {
    fetchCareers();
  }, [searchTerm]);

  const fetchCareers = async () => {
    try {
      setLoading(true);
      const url = searchTerm
        ? `/api/careers?search=${encodeURIComponent(searchTerm)}`
        : "/api/careers";
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch careers: ${response.statusText}`);
      }
      const data = await response.json();
      setCareers(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load careers");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingCareer
        ? `/api/careers/${editingCareer.id}`
        : "/api/careers";
      const method = editingCareer ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Failed to save career: ${response.statusText}`);
      }

      setFormData({
        title: "",
        description: "",
        requirements: "",
        salary_range: "",
      });
      setShowForm(false);
      setEditingCareer(null);
      fetchCareers();
    } catch (err) {
      console.error(err);
      alert("Failed to save career");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this career?")) return;

    try {
      const response = await fetch(`/api/careers/${id}`, { method: "DELETE" });
      if (!response.ok) {
        throw new Error(`Failed to delete career: ${response.statusText}`);
      }
      fetchCareers();
    } catch (err) {
      console.error(err);
      alert("Failed to delete career");
    }
  };

  const handleEdit = (career) => {
    setEditingCareer(career);
    setFormData({
      title: career.title,
      description: career.description,
      requirements: career.requirements || "",
      salary_range: career.salary_range || "",
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCareer(null);
    setFormData({
      title: "",
      description: "",
      requirements: "",
      salary_range: "",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Briefcase className="text-[#1e40af]" size={32} />
              Careers
            </h1>
            <p className="text-gray-600 mt-1">
              Explore career opportunities and add new ones
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-[#1e40af] text-white px-4 py-2 rounded-lg hover:bg-[#1e3a8a] transition flex items-center gap-2"
          >
            <Plus size={20} />
            Add Career
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search careers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
            />
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                {editingCareer ? "Edit Career" : "Add New Career"}
              </h2>
              <button
                onClick={handleCancel}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Requirements
                </label>
                <textarea
                  value={formData.requirements}
                  onChange={(e) =>
                    setFormData({ ...formData, requirements: e.target.value })
                  }
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Salary Range
                </label>
                <input
                  type="text"
                  value={formData.salary_range}
                  onChange={(e) =>
                    setFormData({ ...formData, salary_range: e.target.value })
                  }
                  placeholder="e.g., $80,000 - $120,000"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-[#1e40af] text-white px-6 py-2 rounded-lg hover:bg-[#1e3a8a] transition"
                >
                  {editingCareer ? "Update" : "Add"} Career
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Careers List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#1e40af]"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        ) : careers.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No careers found. {searchTerm && "Try a different search term or "}
            Add your first career!
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {careers.map((career) => (
              <div
                key={career.id}
                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-bold text-gray-900">
                    {career.title}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(career)}
                      className="text-blue-600 hover:text-blue-800 transition"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(career.id)}
                      className="text-red-600 hover:text-red-800 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 mb-3">{career.description}</p>
                {career.requirements && (
                  <div className="mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Requirements:{" "}
                    </span>
                    <span className="text-sm text-gray-600">
                      {career.requirements}
                    </span>
                  </div>
                )}
                {career.salary_range && (
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Salary: </span>
                    <span className="text-green-600 font-semibold">
                      {career.salary_range}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
