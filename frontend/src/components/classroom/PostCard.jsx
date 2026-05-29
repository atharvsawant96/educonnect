import { FileText, MessageCircle } from 'lucide-react';

export default function PostCard({ post }) {
  const author = post.authorName || post.author || "Teacher";
  const fileHref = post.fileUrl ? `http://localhost:8080${post.fileUrl}` : null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow transition">
      <div className="flex items-start gap-4">
        <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-full flex items-center justify-center font-semibold flex-shrink-0">
          {author.charAt(0)}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">{author}</span>
            <span className="text-xs text-gray-500">-</span>
            <span className="text-xs text-gray-500">
              {new Date(post.createdAt).toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric'
              })}
            </span>
            {post.type === "MATERIAL" && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                Material
              </span>
            )}
          </div>

          <p className="mt-2 text-gray-800 leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>

          {fileHref && (
            <a
              href={fileHref}
              target="_blank"
              rel="noreferrer"
              className="mt-4 p-3 bg-gray-50 rounded-xl inline-flex items-center gap-3 text-sm text-indigo-600 hover:underline"
            >
              <FileText size={18} /> Download Attachment
            </a>
          )}

          <div className="flex items-center gap-6 mt-5 text-sm text-gray-500">
            <button className="flex items-center gap-1.5 hover:text-indigo-600 transition">
              <MessageCircle size={18} />
              Comment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
