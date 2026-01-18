"use client";

import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { MessageCircle, Send, Filter } from "lucide-react";

export default function CounselingPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const url = statusFilter
        ? `/api/counseling?status=${encodeURIComponent(statusFilter)}`
        : "/api/counseling";
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch requests: ${response.statusText}`);
      }
      const data = await response.json();
      setRequests(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load counseling requests");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/counseling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Failed to submit request: ${response.statusText}`);
      }

      setFormData({ name: "", email: "", phone: "", message: "" });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
      fetchRequests();
    } catch (err) {
      console.error(err);
      alert("Failed to submit counseling request");
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="text-[#1e40af]" size={32} />
            Career Counseling
          </h1>
          <p className="text-gray-600 mt-1">
            Request guidance from our expert counselors
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Request Form */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Request Counseling
            </h2>

            {success && (
              <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-4">
                Thank you! Your counseling request has been submitted. We'll get
                back to you soon.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  rows={5}
                  placeholder="Tell us about your career questions or concerns..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#1e40af] text-white px-6 py-3 rounded-lg hover:bg-[#1e3a8a] transition flex items-center justify-center gap-2"
              >
                <Send size={20} />
                Submit Request
              </button>
            </form>
          </div>

          {/* Requests List */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Recent Requests
              </h2>
              <div className="flex items-center gap-2">
                <Filter size={18} className="text-gray-500" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1e40af] focus:border-transparent"
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#1e40af]"></div>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                {error}
              </div>
            ) : requests.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No counseling requests found. Submit your first request!
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="border border-gray-200 p-4 rounded-lg hover:border-[#1e40af] transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {request.name}
                        </h3>
                        <p className="text-sm text-gray-600">{request.email}</p>
                        {request.phone && (
                          <p className="text-sm text-gray-600">
                            {request.phone}
                          </p>
                        )}
                      </div>
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusColor(request.status)}`}
                      >
                        {request.status}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm mt-2">
                      {request.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(request.created_at).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
