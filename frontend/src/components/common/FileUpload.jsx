import { useState } from 'react';
import { Upload, X } from 'lucide-react';

export default function FileUpload({ onFileSelect, selectedFile, onRemove }) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <Upload size={40} className="mx-auto text-gray-400 mb-3" />
      <p className="font-medium">Drag & drop file here</p>
      <p className="text-sm text-gray-500 mt-1">or</p>
      
      <label className="mt-3 inline-block bg-gray-100 hover:bg-gray-200 px-5 py-2 rounded-xl cursor-pointer text-sm font-medium">
        Browse File
        <input
          type="file"
          className="hidden"
          onChange={(e) => e.target.files && onFileSelect(e.target.files[0])}
        />
      </label>

      {selectedFile && (
        <div className="mt-4 flex items-center justify-center gap-2 bg-green-50 text-green-700 p-3 rounded-xl">
          <span className="text-sm truncate max-w-[200px]">{selectedFile.name}</span>
          <button onClick={onRemove} className="text-red-500">
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}