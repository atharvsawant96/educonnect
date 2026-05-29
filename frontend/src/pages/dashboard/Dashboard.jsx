import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Navbar from '../../components/common/Navbar';
import { Plus, Users, Calendar, BookOpen } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyClasses();
  }, []);

  const fetchMyClasses = async () => {
  try {
    const res = await api.get('/classes/me');
    setClasses(res.data);
  } catch (err) {
    console.error(err);
    setError('Failed to load classes');
  } finally {
    setLoading(false);
  }
};

  // Create New Class (For Teachers)
  const createNewClass = async () => {
    const className = prompt("Enter Class Name (e.g., Advanced Java)");
    if (!className) return;

    try {
      await api.post('/classes', {
        name: className,
        section: prompt("Section (e.g., A)") || "A",
        subject: prompt("Subject") || "General"
      });
      alert("Class created successfully!");
      fetchMyClasses();
    } catch (err) {
      alert("Failed to create class");
    }
  };

  // Join Class (For Students)
  const joinClass = async () => {
    const code = prompt("Enter Class Code:");
    if (!code || !code.trim()) return;

    try {
      await api.post(`/classes/join/${code.trim()}`);
      alert("✅ Successfully joined the class!");
      fetchMyClasses(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.message || "Invalid class code or you have already joined");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.name?.split(" ")[0]}!
            </h1>
            <p className="text-gray-600 mt-1">
              {user?.role === 'TEACHER' ? 'Manage your classes' : 'Continue your learning journey'}
            </p>
          </div>

          <div className="flex gap-3">
            {user?.role === 'TEACHER' && (
              <button
                onClick={createNewClass}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-medium transition"
              >
                <Plus size={20} />
                Create Class
              </button>
            )}

            {user?.role === 'STUDENT' && (
              <button
                onClick={joinClass}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-medium transition"
              >
                <Users size={20} />
                Join Class
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-600"></div>
          </div>
        ) : error ? (
          <p className="text-red-600 text-center py-10">{error}</p>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <BookOpen size={24} />
              My Classes ({classes.length})
            </h2>

            {classes.length === 0 ? (
              <div className="bg-white rounded-3xl shadow p-16 text-center">
                <BookOpen size={80} className="mx-auto text-gray-300 mb-6" />
                <h3 className="text-2xl font-medium text-gray-700">No classes yet</h3>
                <p className="text-gray-500 mt-3 max-w-md mx-auto">
                  {user?.role === 'TEACHER'
                    ? "Create your first class to get started"
                    : "Use Join Class button to enter a class using code"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes.map((cls) => (
                  <div
                    key={cls.id}
                    onClick={() => window.location.href = `/classroom/${cls.id}`}
                    className="bg-white rounded-3xl shadow hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100"
                  >
                    <div className="h-44 bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-600 relative">
                      <div className="absolute bottom-5 left-5 text-white">
                        <p className="text-sm opacity-90">{cls.section}</p>
                        <h3 className="text-2xl font-bold leading-tight mt-1">{cls.name}</h3>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center text-gray-600 text-sm">
                          <Users size={18} className="mr-1.5" />
                          <span>{cls.totalStudents || 0} students</span>
                        </div>
                        <span className="text-xs bg-green-100 text-green-700 px-4 py-1.5 rounded-full font-medium">
                          Active
                        </span>
                      </div>

                      <div className="mt-4 text-xs text-gray-500 flex items-center gap-2">
                        <Calendar size={16} />
                        Created {new Date(cls.createdAt).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}