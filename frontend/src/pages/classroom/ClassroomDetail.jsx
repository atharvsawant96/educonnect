import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Navbar from '../../components/common/Navbar';
import PostCard from '../../components/classroom/PostCard';
import AssignmentCard from '../../components/classroom/AssignmentCard';
import AssignmentSubmission from '../../components/classroom/AssignmentSubmission';
import FileUpload from '../../components/common/FileUpload';
import Button from '../../components/common/Button';
import { ArrowLeft, FileText, Plus, Users, X } from 'lucide-react';

export default function ClassroomDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [classroom, setClassroom] = useState(null);
  const [activeTab, setActiveTab] = useState('stream');
  const [posts, setPosts] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentSubmissions, setStudentSubmissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionModal, setSubmissionModal] = useState(null);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [materialContent, setMaterialContent] = useState('');
  const [materialFile, setMaterialFile] = useState(null);
  const [materialUploading, setMaterialUploading] = useState(false);

  const isTeacher = user?.role === 'TEACHER';

  useEffect(() => {
    fetchClassroomData();
  }, [id]);

  const fetchStudentSubmissions = async (assignmentList) => {
    if (isTeacher || !assignmentList.length) {
      setStudentSubmissions({});
      return;
    }

    const entries = await Promise.all(
      assignmentList.map(async (assignment) => {
        try {
          const res = await api.get(`/assignments/${assignment.id}/submission/me`);
          return [assignment.id, res.data];
        } catch (err) {
          if (err.response?.status === 400 || err.response?.status === 404) {
            return [assignment.id, null];
          }
          throw err;
        }
      })
    );

    setStudentSubmissions(Object.fromEntries(entries));
  };

  const fetchClassroomData = async () => {
    try {
      const [classRes, postRes, assignRes, studentsRes] = await Promise.all([
        api.get(`/classes/${id}`),
        api.get(`/classes/${id}/posts`),
        api.get(`/classes/${id}/assignments`),
        api.get(`/classes/${id}/students`)
      ]);

      const assignmentList = assignRes.data || [];
      setClassroom(classRes.data);
      setPosts(postRes.data || []);
      setAssignments(assignmentList);
      setStudents(studentsRes.data || []);
      await fetchStudentSubmissions(assignmentList);
    } catch (err) {
      console.error("Load Error:", err.response?.data || err.message);
      if (err.response?.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.clear();
        window.location.href = '/login';
      } else {
        alert("Failed to load classroom. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    const content = prompt("Write announcement:");
    if (!content?.trim()) return;

    try {
      await api.post(`/classes/${id}/posts`, {
        content: content.trim(),
        type: "ANNOUNCEMENT"
      });
      fetchClassroomData();
      alert("Announcement posted successfully!");
    } catch (err) {
      alert("Failed to create announcement: " + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateMaterial = () => {
    setMaterialContent('');
    setMaterialFile(null);
    setMaterialModalOpen(true);
  };

  const handleSubmitMaterial = async () => {
    if (!materialContent.trim()) {
      alert("Please enter a title or note");
      return;
    }

    if (!materialFile) {
      alert("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("content", materialContent.trim());
    formData.append("type", "MATERIAL");
    formData.append("file", materialFile);

    try {
      setMaterialUploading(true);
      await api.post(`/classes/${id}/posts`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMaterialModalOpen(false);
      setMaterialContent('');
      setMaterialFile(null);
      fetchClassroomData();
      alert("Resource material added successfully!");
    } catch (err) {
      alert("Failed to add material: " + (err.response?.data?.message || err.message));
    } finally {
      setMaterialUploading(false);
    }
  };

  const handleCreateAssignment = async () => {
    const title = prompt("Assignment Title:");
    if (!title?.trim()) return;

    const description = prompt("Description:");
    const dueDate = prompt("Due Date (YYYY-MM-DD):", "2026-06-10");
    if (!dueDate?.trim()) return;

    try {
      await api.post(`/classes/${id}/assignments`, {
        title: title.trim(),
        description: description || "",
        dueDate: `${dueDate}T23:59:00`,
        points: 100
      });
      fetchClassroomData();
      alert("Assignment created successfully!");
    } catch (err) {
      alert("Failed to create assignment: " + (err.response?.data?.message || err.message));
    }
  };

  const handleViewSubmissions = async (assignment) => {
    try {
      const res = await api.get(`/assignments/${assignment.id}/submissions`);
      setSubmissionModal({ assignment, submissions: res.data || [] });
    } catch (err) {
      alert("Failed to load submissions: " + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteSubmission = async (submission) => {
    if (!confirm("Delete your submission?")) return;

    try {
      await api.delete(`/submissions/${submission.id}`);
      fetchClassroomData();
      alert("Submission deleted");
    } catch (err) {
      alert("Failed to delete submission: " + (err.response?.data?.message || err.message));
    }
  };

  const handleSubmissionSuccess = () => {
    setSelectedAssignment(null);
    fetchClassroomData();
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading classroom...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-6">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 mb-4 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        <div className="bg-white rounded-3xl p-6 mb-6 shadow">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h1 className="text-3xl font-bold">{classroom?.name}</h1>
              <p className="text-gray-600">{classroom?.section} - {classroom?.subject}</p>
            </div>
            <div className="bg-indigo-50 px-5 py-2 rounded-2xl font-mono text-indigo-700">
              Code: <strong>{classroom?.code}</strong>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-1 mb-6 flex shadow-sm">
          {['stream', 'classwork', 'people'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 font-medium rounded-xl transition ${activeTab === tab ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100'}`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {activeTab === 'stream' && (
              <>
                <div className="bg-white p-5 rounded-2xl shadow-sm space-y-4">
                  <input
                    type="text"
                    onClick={handleCreatePost}
                    placeholder="Announce something to class..."
                    className="w-full bg-gray-100 rounded-full px-6 py-3 cursor-pointer"
                    readOnly
                  />
                  {isTeacher && (
                    <Button variant="outline" onClick={handleCreateMaterial}>
                      <FileText size={18} /> Add Material
                    </Button>
                  )}
                </div>

                {posts.map(post => <PostCard key={post.id} post={post} />)}
              </>
            )}

            {activeTab === 'classwork' && (
              <div className="bg-white p-6 rounded-3xl shadow-sm">
                <div className="flex justify-between mb-6">
                  <h3 className="text-2xl font-semibold">Assignments</h3>
                  {isTeacher && (
                    <Button onClick={handleCreateAssignment}>
                      <Plus size={20} /> New Assignment
                    </Button>
                  )}
                </div>

                <div className="space-y-4">
                  {assignments.map(assignment => (
                    <AssignmentCard
                      key={assignment.id}
                      assignment={assignment}
                      isTeacher={isTeacher}
                      submission={studentSubmissions[assignment.id]}
                      onSubmitClick={setSelectedAssignment}
                      onViewSubmissions={handleViewSubmissions}
                      onDeleteSubmission={handleDeleteSubmission}
                    />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'people' && (
              <div className="bg-white p-6 rounded-3xl shadow-sm">
                <h3 className="text-2xl font-semibold mb-6">People</h3>

                <div className="mb-8">
                  <p className="text-sm font-semibold text-gray-500 uppercase mb-3">Teacher</p>
                  <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold">
                      {classroom?.teacher?.name?.charAt(0) || "T"}
                    </div>
                    <div>
                      <p className="font-medium">{classroom?.teacher?.name}</p>
                      <p className="text-sm text-gray-500">{classroom?.teacher?.email}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase mb-3">
                    Students ({students.length})
                  </p>
                  <div className="space-y-3">
                    {students.length === 0 ? (
                      <div className="text-gray-500 flex items-center gap-2 p-4 border border-dashed border-gray-300 rounded-2xl">
                        <Users size={18} /> No students have joined this class yet.
                      </div>
                    ) : (
                      students.map(student => (
                        <div key={student.id} className="flex items-center gap-3 p-4 border border-gray-200 rounded-2xl">
                          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold">
                            {student.name?.charAt(0) || "S"}
                          </div>
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-gray-500">{student.email}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full">
            <AssignmentSubmission
              assignment={selectedAssignment}
              onSubmitted={handleSubmissionSuccess}
              onCancel={() => setSelectedAssignment(null)}
            />
          </div>
        </div>
      )}

      {materialModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-2xl font-semibold">Add Material</h3>
                <p className="text-gray-500">Upload a resource for students.</p>
              </div>
              <button onClick={() => setMaterialModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title or note
            </label>
            <input
              value={materialContent}
              onChange={(event) => setMaterialContent(event.target.value)}
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 mb-5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Example: Chapter 3 notes"
            />

            <FileUpload
              onFileSelect={setMaterialFile}
              selectedFile={materialFile}
              onRemove={() => setMaterialFile(null)}
            />

            <div className="mt-6 flex gap-3">
              <Button
                onClick={handleSubmitMaterial}
                disabled={materialUploading}
                className="flex-1"
              >
                <FileText size={18} /> {materialUploading ? "Uploading..." : "Upload Material"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setMaterialModalOpen(false)}
                disabled={materialUploading}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {submissionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-2xl font-semibold">Submissions</h3>
                <p className="text-gray-500">{submissionModal.assignment.title}</p>
              </div>
              <button onClick={() => setSubmissionModal(null)} className="p-2 hover:bg-gray-100 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              {submissionModal.submissions.length === 0 ? (
                <p className="text-gray-500 border border-dashed border-gray-300 rounded-2xl p-5">
                  No submissions yet.
                </p>
              ) : (
                submissionModal.submissions.map(submission => (
                  <div key={submission.id} className="flex items-center justify-between gap-4 border border-gray-200 rounded-2xl p-4">
                    <div>
                      <p className="font-medium">{submission.studentName}</p>
                      <p className="text-sm text-gray-500">
                        Submitted {new Date(submission.submittedAt).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <a
                      href={`http://localhost:8080${submission.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:underline text-sm font-medium"
                    >
                      View File
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
