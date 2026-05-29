import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import api from '../../services/api';
import FileUpload from '../common/FileUpload';

export default function AssignmentSubmission({ assignment, onSubmitted, onCancel }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitAssignment = async () => {
    if (!selectedFile) {
      alert("Please select a file to submit");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      await api.post(`/assignments/${assignment.id}/submit`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setSubmitted(true);
      setTimeout(() => {
        alert("Assignment submitted successfully!");
        onSubmitted?.();
      }, 800);
    } catch (err) {
      alert("Failed to submit assignment: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
        <CheckCircle size={60} className="mx-auto text-green-600 mb-4" />
        <h3 className="text-xl font-semibold text-green-800">Assignment Submitted</h3>
        <p className="text-green-600 mt-2">Your work has been submitted successfully.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm">
      <h3 className="text-2xl font-semibold mb-2">Submit Assignment</h3>
      <p className="text-gray-600 mb-6">{assignment.title}</p>

      <FileUpload
        onFileSelect={setSelectedFile}
        selectedFile={selectedFile}
        onRemove={() => setSelectedFile(null)}
      />

      <div className="mt-6 flex gap-4">
        <button
          onClick={handleSubmitAssignment}
          disabled={!selectedFile || loading}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-4 rounded-2xl transition flex items-center justify-center gap-2"
        >
          {loading ? "Submitting..." : "Submit Assignment"}
        </button>

        <button
          onClick={onCancel}
          className="px-8 border border-gray-300 rounded-2xl font-medium"
        >
          Cancel
        </button>
      </div>

      <p className="text-xs text-gray-500 text-center mt-6">
        Accepted formats: PDF, DOC, DOCX, JPG, PNG
      </p>
    </div>
  );
}
