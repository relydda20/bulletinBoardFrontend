import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, MessageCircle, Send, User } from "lucide-react";

const POSTS_KEY = "echo-demo-posts";
const USERS_KEY = "echo-demo-users";
const COMMENTS_KEY = "echo-demo-comments";

export default function PostPage({ currentUser, onRequireAuth }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [users, setUsers] = useState({});

 useEffect(() => {
  const posts = JSON.parse(localStorage.getItem(POSTS_KEY) || "[]");
  const found = posts.find((p) => String(p.id) === id);
  setPost(found);

  try {
    const stored = localStorage.getItem(COMMENTS_KEY);
    const parsed = stored ? JSON.parse(stored) : {};
    const allComments = Array.isArray(parsed)
      ? parsed // kalau dulu sempat pakai array
      : Object.values(parsed).flat(); // kalau disimpan per postId

    setComments(allComments.filter((c) => String(c.postId) === id));
     } catch (err) {
    console.error("Failed to load comments:", err);
    setComments([]);
    }

    const storedUsers = JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
    setUsers(storedUsers);
    }, [id]);



  function handleAddComment(e) {
  e.preventDefault();
  if (!currentUser) {
    onRequireAuth();
    return;
  }
  if (!newComment.trim()) return;

  const newC = {
    id: Date.now(),
    postId: id,
    author: currentUser,
    text: newComment.trim(),
    createdAt: new Date().toISOString(),
  };

  // ambil data lama dengan aman
  let allComments = [];
  try {
    const stored = localStorage.getItem(COMMENTS_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    allComments = Array.isArray(parsed) ? parsed : [];
  } catch {
    allComments = [];
  }

  const updated = [...allComments, newC];
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(updated));
  setComments(updated.filter((c) => String(c.postId) === id));
  setNewComment("");
    }


  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        <p>Post not found.</p>
      </div>
    );
  }

  const authorName = users[post.author]?.username || post.username || post.author;
  const date = new Date(Number(post.id)).toLocaleString();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-sky-400 hover:text-sky-300"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>
        </div>

        {/* Post Content */}
        <article className="bg-gray-800/60 p-8 rounded-2xl border border-gray-700 shadow-xl">
          <h1 className="text-3xl font-bold mb-4 text-sky-400">{post.title}</h1>
          <div className="flex items-center gap-3 mb-6 text-slate-400 text-sm">
            <div className="flex items-center gap-2">
              <User size={16} />
              <span>{authorName}</span>
            </div>
            <span>•</span>
            <span>{date}</span>
          </div>
          <p className="text-slate-200 leading-relaxed whitespace-pre-line">
            {post.body}
          </p>
        </article>

        {/* Comments Section */}
        <section className="mt-10">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <MessageCircle size={22} />
            Comments ({comments.length})
          </h2>

          <div className="space-y-5">
            {comments.length > 0 ? (
              comments.map((c) => {
                const username =
                  users[c.author]?.username || c.author.split("@")[0];
                return (
                  <div
                    key={c.id}
                    className="bg-gray-800/70 border border-gray-700 rounded-xl p-4"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-slate-300">
                        <User size={16} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200">{username}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(c.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-slate-300 ml-11">{c.text}</p>
                  </div>
                );
              })
            ) : (
              <p className="text-slate-500">No comments yet. Be the first!</p>
            )}
          </div>

          {/* Comment Form */}
          <form
            onSubmit={handleAddComment}
            className="mt-6 flex items-center gap-3 bg-gray-800/60 border border-gray-700 rounded-xl p-3"
          >
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 bg-transparent outline-none text-slate-200 placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="bg-sky-500 hover:bg-sky-400 text-black px-4 py-2 rounded-xl flex items-center gap-2 font-semibold transition"
            >
              <Send size={16} />
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
