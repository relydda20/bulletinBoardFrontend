import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, User, MessageCircle, Send } from "lucide-react";
import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
axios.defaults.baseURL = API_BASE_URL;
axios.defaults.withCredentials = true;

export default function PostPage({ currentUser, onRequireAuth }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch post by shortId
      const response = await axios.get(`/posts/${id}`);
      
      if (response.data.success) {
        const postData = response.data.data;
        setPost({
          id: postData.shortId,
          title: postData.title,
          body: postData.content,
          author: postData.author.email || postData.author.username,
          username: postData.author.displayName || postData.author.username,
          createdAt: postData.createdAt,
          authorData: postData.author
        });
        
        // Set comments if they exist
        if (postData.comments) {
          setComments(postData.comments.map(comment => ({
            id: comment._id,
            content: comment.content,
            author: comment.author.displayName || comment.author.username,
            createdAt: comment.createdAt
          })));
        }
      } else {
        setError('Post not found');
      }
    } catch (err) {
      console.error('Error fetching post:', err);
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      onRequireAuth();
      return;
    }

    if (!newComment.trim()) return;

    try {
      setSubmittingComment(true);
      const response = await axios.post(`/posts/${id}/comments`, {
        content: newComment
      });

      if (response.data.success) {
        setNewComment("");
        // Refresh post to get updated comments
        await fetchPost();
      } else {
        alert('Failed to add comment: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment. Please try again.');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fefae0] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#d4a373] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading post...</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-[#fefae0] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Post not found'}</p>
          <Link 
            to="/"
            className="px-4 py-2 bg-[#d4a373] text-white rounded hover:bg-[#b08a5d] transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fefae0] py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[#d4a373] hover:text-[#b08a5d] mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to posts
        </Link>

        {/* Post */}
        <article className="bg-[#faedcd] p-8 rounded-xl shadow-lg border border-[#e9edc9] mb-8">
          <h1 className="text-3xl font-bold mb-4 text-gray-800">{post.title}</h1>
          
          <div className="flex items-center gap-3 mb-6 text-sm text-gray-600">
            <div className="p-2 bg-[#e9edc9] rounded-full">
              <User size={20} className="text-gray-700" />
            </div>
            <div>
              <span className="font-medium">{post.username}</span>
              {post.createdAt && (
                <span className="block text-gray-500">
                  {new Date(post.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              )}
            </div>
          </div>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {post.body}
            </p>
          </div>
        </article>

        {/* Comments Section */}
        <div className="bg-[#faedcd] rounded-xl shadow-lg border border-[#e9edc9] p-6">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
            <MessageCircle size={24} />
            Comments ({comments.length})
          </h2>

          {/* Add Comment Form */}
          {currentUser ? (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <div className="mb-4">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg bg-[#fefae0] border border-[#d4a373] focus:ring-2 focus:ring-[#d4a373] focus:border-transparent resize-none"
                  disabled={submittingComment}
                />
              </div>
              <button
                type="submit"
                disabled={!newComment.trim() || submittingComment}
                className="flex items-center gap-2 px-6 py-2 bg-[#ccd5ae] text-gray-800 rounded-lg hover:bg-[#d4a373] transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={16} />
                {submittingComment ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-[#e9edc9] rounded-lg text-center">
              <p className="text-gray-600 mb-2">Please sign in to comment</p>
              <button
                onClick={onRequireAuth}
                className="px-4 py-2 bg-[#d4a373] text-white rounded hover:bg-[#b08a5d] transition"
              >
                Sign In
              </button>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-[#fefae0] p-4 rounded-lg border border-[#e9edc9]"
                >
                  <div className="flex items-center gap-2 mb-2 text-sm text-gray-600">
                    <div className="p-1 bg-[#e9edc9] rounded-full">
                      <User size={16} className="text-gray-700" />
                    </div>
                    <span className="font-medium">{comment.author}</span>
                    {comment.createdAt && (
                      <span className="text-gray-500">
                        • {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}