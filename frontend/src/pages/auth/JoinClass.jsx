import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Button from '../../components/common/Button';

export default function JoinClass() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    try {
      await api.post(`/classes/join/${code.trim()}`);
      alert("Joined successfully!");
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || "Failed to join class");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto mt-20 px-4">
        <div className="bg-white rounded-3xl shadow p-10">
          <h2 className="text-3xl font-bold text-center mb-2">Join Class</h2>
          <p className="text-gray-500 text-center mb-8">
            Ask your teacher for the class code
          </p>

          <form onSubmit={handleJoin}>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter Class Code"
              className="w-full text-center text-2xl tracking-widest font-mono border-2 border-gray-200 focus:border-indigo-500 rounded-2xl py-6 mb-6"
              maxLength={8}
            />

            <Button type="submit" disabled={loading} className="w-full py-4 text-lg">
              {loading ? "Joining..." : "Join Class"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}