import { Calendar, ExternalLink, FileText, Trash2, Upload } from 'lucide-react';

export default function AssignmentCard({
  assignment,
  isTeacher,
  submission,
  onSubmitClick,
  onViewSubmissions,
  onDeleteSubmission
}) {
  const isOverdue = new Date(assignment.dueDate) < new Date();
  const fileHref = submission?.fileUrl ? `http://localhost:8080${submission.fileUrl}` : null;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-indigo-300 transition-all">
      <div className="flex justify-between items-start gap-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
            <FileText size={24} />
          </div>
          <div>
            <h4 className="font-semibold text-lg text-gray-900">{assignment.title}</h4>
            <p className="text-gray-600 text-sm mt-1 line-clamp-2">{assignment.description}</p>
          </div>
        </div>

        <span className="inline-block px-3 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
          {assignment.points} pts
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div className={`flex items-center gap-2 ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
          <Calendar size={18} />
          Due: {new Date(assignment.dueDate).toLocaleDateString('en-IN')}
        </div>

        {isTeacher ? (
          <button
            onClick={() => onViewSubmissions(assignment)}
            className="text-indigo-600 hover:underline text-sm font-medium"
          >
            View Submissions
          </button>
        ) : (
          <div className="flex items-center gap-3">
            {fileHref && (
              <a
                href={fileHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
              >
                <ExternalLink size={16} /> View
              </a>
            )}
            {submission && (
              <button
                onClick={() => onDeleteSubmission(submission)}
                className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:underline"
              >
                <Trash2 size={16} /> Delete
              </button>
            )}
            <button
              onClick={() => onSubmitClick(assignment)}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition"
            >
              <Upload size={16} /> {submission ? "Resubmit" : "Submit"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
