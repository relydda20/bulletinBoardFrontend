import { useState, useEffect } from "react";
import { User, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";

// Configure axios defaults
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
axios.defaults.baseURL = API_BASE_URL;
axios.defaults.withCredentials = true; // For httpOnly cookies

// Remove localStorage functions for posts (keep users for local profile data)
const USERS_KEY = "echo-demo-users";

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export default function Dashboard({ currentUser, onSignOut, onRequireAuth }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [filter, setFilter] = useState("all");
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [profileUser, setProfileUser] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");

  // Fetch posts from backend
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/posts');
      
      if (response.data.success) {
        // Transform backend data to match frontend format
        const transformedPosts = response.data.data.map(post => ({
          id: post.shortId, // Use shortId as ID
          author: post.author.email || post.author.username,
          username: post.author.displayName || post.author.username,
          title: post.title,
          body: post.content,
          createdAt: post.createdAt,
          authorData: post.author // Keep full author data
        }));
        setPosts(transformedPosts);
      } else {
        setError('Failed to load posts');
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  // Load posts on component mount
  useEffect(() => {
    fetchPosts();
  }, []);

  const usersMap = loadUsers();

  function handleNewPostClick() {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setShowNewPost(true);
    setFilter("all");
  }

  function handleCancelNewPost() {
    setShowNewPost(false);
    setNewTitle("");
    setNewBody("");
  }

  async function handleSubmitNewPost(e) {
    e.preventDefault();
    
    if (!currentUser) {
      onRequireAuth();
      return;
    }

    try {
      const postData = {
        title: newTitle || "Untitled",
        content: newBody || "",
        tags: [] // Add tags if needed
      };

      const response = await axios.post('/posts', postData);
      
      if (response.data.success) {
        // Refresh posts after creating new one
        await fetchPosts();
        setShowNewPost(false);
        setNewTitle("");
        setNewBody("");
        setFilter("profile-posts");
        setProfileUser(currentUser);
      } else {
        alert('Failed to create post: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    }
  }

  function handleViewProfile(email) {
    setProfileUser(email);
    setFilter("profile-posts");
  }

  async function handleDeletePost(postId) {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    
    try {
      const response = await axios.delete(`/posts/${postId}`);
      
      if (response.data.success) {
        // Refresh posts after deletion
        await fetchPosts();
      } else {
        alert('Failed to delete post: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post. Please try again.');
    }
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    const updated = { ...usersMap };
    if (!updated[currentUser]) updated[currentUser] = {};
    updated[currentUser].username = editUsername || currentUser;
    updated[currentUser].bio = editBio || "";
    saveUsers(updated);
    setIsEditingProfile(false);
  }

  const isOwnProfile = profileUser === currentUser;
  const displayed =
    filter === "all"
      ? posts
      : filter.startsWith("profile")
      ? posts.filter((p) => p.author === profileUser || p.authorData?.email === profileUser)
      : [];

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#fefae0] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#d4a373] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading posts...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#fefae0] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchPosts}
            className="px-4 py-2 bg-[#d4a373] text-white rounded hover:bg-[#b08a5d] transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fefae0] text-gray-800 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-[#e9edc9] border-r border-[#d4a373] flex flex-col justify-between py-6 px-6 sticky top-0 h-screen shadow-lg">
        <div>
          <div className="text-sm text-gray-600 mb-4">
            {currentUser ? (
              <>
                Signed in as
                <br />
                <strong className="block mt-1 text-gray-800 truncate">
                  {currentUser}
                </strong>
              </>
            ) : (
              <span className="text-gray-500">Browsing as guest</span>
            )}
          </div>

          <nav className="flex flex-col gap-3">
            <button
              onClick={() => {
                setFilter("all");
                setProfileUser(null);
                setShowNewPost(false);
              }}
              className={`text-left px-3 py-2 rounded-lg ${
                filter === "all"
                  ? "bg-[#d4a373] text-white"
                  : "bg-[#ccd5ae] hover:bg-[#d4a373] hover:text-white transition"
              }`}
            >
              Home
            </button>
            <button
              onClick={handleNewPostClick}
              className="text-left px-3 py-2 rounded-lg bg-[#ccd5ae] hover:bg-[#d4a373] hover:text-white transition"
            >
              New Post
            </button>
            {currentUser && (
              <button
                onClick={() => handleViewProfile(currentUser)}
                className="px-4 py-2 bg-[#ccd5ae] rounded hover:bg-[#d4a373] hover:text-white transition"
              >
                Profile
              </button>
            )}
            <button
              onClick={fetchPosts}
              className="text-left px-3 py-2 rounded-lg bg-[#ccd5ae] hover:bg-[#d4a373] hover:text-white transition text-sm"
            >
              Refresh Posts
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-10 py-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {/* Profile Section */}
          {filter.startsWith("profile") && profileUser && (
            <div className="mb-8 bg-[#faedcd] p-5 rounded-xl border border-[#d4a373]">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#e9edc9] rounded-full">
                  <User size={40} className="text-gray-700" />
                </div>
                <div>
                  {isEditingProfile ? (
                    <form onSubmit={handleSaveProfile} className="space-y-2">
                      <input
                        value={editUsername}
                        onChange={(e) => setEditUsername(e.target.value)}
                        className="bg-[#fefae0] px-3 py-1 rounded w-full border border-[#d4a373]"
                        placeholder="Username"
                      />
                      <textarea
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        className="bg-[#fefae0] px-3 py-1 rounded w-full border border-[#d4a373]"
                        placeholder="Bio"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          type="submit"
                          className="px-3 py-1 bg-[#ccd5ae] rounded text-gray-800 hover:bg-[#d4a373] transition"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="px-3 py-1 border border-[#d4a373] rounded hover:bg-[#d4a373] hover:text-white transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <h2 className="text-2xl font-bold text-gray-800">
                        {usersMap[profileUser]?.username || profileUser}
                      </h2>
                      <p className="text-gray-600">
                        {usersMap[profileUser]?.bio || "No bio yet."}
                      </p>
                      {isOwnProfile && (
                        <button
                          onClick={() => {
                            setEditUsername(
                              usersMap[profileUser]?.username || ""
                            );
                            setEditBio(usersMap[profileUser]?.bio || "");
                            setIsEditingProfile(true);
                          }}
                          className="mt-2 text-sm text-[#d4a373] hover:text-[#b08a5d] transition-colors"
                        >
                          Edit Profile
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* New Post Form */}
          {showNewPost && (
            <div className="mb-6 bg-[#faedcd] p-4 rounded-lg border border-[#d4a373]">
              <h3 className="text-xl font-semibold mb-2">Create new post</h3>
              <form onSubmit={handleSubmitNewPost} className="space-y-3">
                <div>
                  <label className="block text-sm mb-1">Title</label>
                  <input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#fefae0] border border-[#d4a373]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Content</label>
                  <textarea
                    value={newBody}
                    onChange={(e) => setNewBody(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 rounded bg-[#fefae0] border border-[#d4a373]"
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-[#ccd5ae] text-gray-800 font-semibold hover:bg-[#d4a373] transition"
                  >
                    Publish
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelNewPost}
                    className="px-4 py-2 rounded border border-[#d4a373] hover:bg-[#d4a373] hover:text-white transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Posts List */}
          {!showNewPost && (
            <div className="grid grid-cols-1 gap-8">
              {displayed.length > 0 ? (
                displayed.map((p) => {
                  const authorName = p.username || p.authorData?.displayName || p.authorData?.username || p.author;
                  const canDelete = currentUser && (p.author === currentUser || p.authorData?.email === currentUser);
                  
                  return (
                    <article
                      key={p.id}
                      className="bg-[#faedcd] p-5 rounded-xl shadow-md hover:shadow-2xl hover:shadow-[#d4a373]/20 hover:border-[#d4a373] transition-all duration-300 border border-[#e9edc9] w-full max-w-4xl mx-auto transform hover:-translate-y-1"
                    >
                      <Link to={`/post/${p.id}`} className="block group">
                        <div className="flex items-start justify-between">
                          <h3 className="text-2xl font-semibold mb-2 group-hover:text-[#d4a373] transition-colors duration-300">
                            {p.title}
                          </h3>
                          {canDelete && (
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                handleDeletePost(p.id);
                              }}
                              className="ml-4 text-xs text-red-600 hover:text-red-800 transition-colors"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 mb-3">
                          by{" "}
                          <span
                            className="hover:underline cursor-pointer transition-colors duration-200"
                            onClick={(e) => {
                              e.preventDefault();
                              handleViewProfile(p.author);
                            }}
                          >
                            {authorName}
                          </span>
                          {p.createdAt && (
                            <span className="ml-2 text-gray-500">
                              • {new Date(p.createdAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-700 leading-relaxed break-words">
                          {p.body.slice(0, 200)}
                          {p.body.length > 200 && "..."}
                        </p>
                      </Link>
                      <div className="flex items-center justify-end pt-2 border-t border-[#e9edc9] mt-3">
                        <Link
                          to={`/post/${p.id}`}
                          className="flex items-center gap-2 text-[#d4a373] hover:text-[#b08a5d] text-sm transition-colors duration-200"
                        >
                          <MessageCircle size={16} />
                          View Comments
                        </Link>
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <p className="text-xl text-gray-600">
                    {filter === "all" ? "No posts available" : "No posts yet from this user"}
                  </p>
                  {filter === "all" && !currentUser && (
                    <p className="text-gray-500 mt-2">
                      Posts from registered users will appear here
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}