import { useState, useEffect } from "react";
import { User, MessageCircle, X } from "lucide-react";

const POSTS_KEY = "echo-demo-posts";
const USERS_KEY = "echo-demo-users";
const COMMENTS_KEY = "echo-demo-comments";

function loadPosts() {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("Failed to load posts:", e);
    return null;
  }
}

function savePosts(posts) {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadComments() {
  try {
    const raw = localStorage.getItem(COMMENTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveComments(comments) {
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
}

export default function Dashboard({ currentUser, onSignOut, onRequireAuth }) {
  const [posts, setPosts] = useState([]);
  const [showNewPost, setShowNewPost] = useState(false);
  const [filter, setFilter] = useState("all"); // all | profile-posts | profile-comments
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [profileUser, setProfileUser] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    let data = loadPosts();
    if (!data) {
      data = [
        {
          id: 1,
          author: "alice@example.com",
          title: "Hello world",
          body: "This is my first post on Echo.",
        },
        {
          id: 2,
          author: "bob@example.com",
          title: "React tips",
          body: "Here are some small React tips and tricks.",
        },
      ];
      savePosts(data);
    }
    setPosts(data);
  }, []);

  useEffect(() => {
    const onStorage = () => {
      const updated = loadPosts();
      if (updated) setPosts(updated);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const usersMap = loadUsers();

  function handleNewPostClick() {
  if (!currentUser) {
    onRequireAuth(); // Minta login dulu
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

  function handleSubmitNewPost(e) {
    e.preventDefault();
    const nextId = posts && posts.length ? Math.max(...posts.map((x) => x.id)) + 1 : 1;
    const users = loadUsers();
    const username =
      users[currentUser] && users[currentUser].username
        ? users[currentUser].username
        : undefined;
    const post = {
      id: nextId,
      author: currentUser,
      username,
      body: newBody || "",
      title: newTitle || "Untitled",
    };
    const next = [post, ...(posts || [])];
    setPosts(next);
    savePosts(next);
    setShowNewPost(false);
    setNewTitle("");
    setNewBody("");
    setFilter("profile-posts");
    setProfileUser(currentUser);
  }

  function handleViewProfile(email) {
    setProfileUser(email);
    setFilter("profile-posts");
  }

  function handleDeletePost(id) {
  if (!currentUser) {
    onRequireAuth(); // Minta login dulu
    return;
  }
  if (!window.confirm("Are you sure you want to delete this post?")) return;
  const next = (posts || []).filter((p) => p.id !== id);
  setPosts(next);
  savePosts(next);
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

  function handlePostClick(post) {
    setSelectedPost(post);
  }

  function handleClosePostDetails() {
    setSelectedPost(null);
    setNewComment("");
  }

  function handleAddComment(e) {
  e.preventDefault();
  if (!currentUser) {
    onRequireAuth(); // Minta login dulu
    return;
  }
  if (!newComment.trim() || !selectedPost) return;

  const comments = loadComments();
  const postComments = comments[selectedPost.id] || [];
  const updatedComments = {
    ...comments,
    [selectedPost.id]: [
      ...postComments,
      {
        id: Date.now(),
        author: currentUser,
        text: newComment.trim(),
        timestamp: new Date().toISOString(),
      },
    ],
  };

  saveComments(updatedComments);
  setNewComment("");
  }


  const isOwnProfile = profileUser === currentUser;
  const displayed =
    filter === "all"
      ? posts
      : filter.startsWith("profile")
      ? posts.filter((p) => p.author === profileUser)
      : [];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <aside className="w-72 bg-gray-800/60 border-r border-gray-700 flex flex-col justify-between py-6 px-6 sticky top-0 h-screen shadow-lg">
        <div>
          <div className="text-sm text-slate-300 mb-4">
            Signed in as
            <br />
            <strong className="block mt-1 text-white truncate">
              {currentUser}
            </strong>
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
                  ? "bg-gray-700"
                  : "bg-gray-700/40 hover:bg-gray-700 transition"
              }`}
            >
              Home
            </button>
            <button
              onClick={handleNewPostClick}
              className="text-left px-3 py-2 rounded-lg bg-gray-700/40 hover:bg-gray-700 transition"
            >
              New Post
            </button>
            <button
              onClick={() => {
                if (!currentUser) {
                  onRequireAuth(); // minta login dulu
                  return;
                }
                // nanti di sini bisa diarahkan ke halaman profile user
                alert(`Welcome to your profile, ${currentUser}!`);
              }}
              className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition"
            >
              Profile
            </button>

          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-10 py-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {/* Profile Section */}
          {filter.startsWith("profile") && profileUser && (
            <div className="mb-8 bg-slate-800 p-5 rounded-xl border border-gray-700">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-700 rounded-full">
                  <User size={40} />
                </div>
                <div>
                  {isEditingProfile ? (
                    <form onSubmit={handleSaveProfile} className="space-y-2">
                      <input
                        value={editUsername}
                        onChange={(e) => setEditUsername(e.target.value)}
                        className="bg-slate-700 px-3 py-1 rounded w-full"
                        placeholder="Username"
                      />
                      <textarea
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        className="bg-slate-700 px-3 py-1 rounded w-full"
                        placeholder="Bio"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          type="submit"
                          className="px-3 py-1 bg-sky-500 rounded text-black"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="px-3 py-1 border border-slate-500 rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <h2 className="text-2xl font-bold">
                        {usersMap[profileUser]?.username || profileUser}
                      </h2>
                      <p className="text-slate-400">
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
                          className="mt-2 text-sm text-sky-400 hover:text-sky-300"
                        >
                          Edit Profile
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-6 mt-6 border-t border-slate-700 pt-4">
                <button
                  onClick={() => setFilter("profile-posts")}
                  className={`pb-1 ${
                    filter === "profile-posts"
                      ? "border-b-2 border-sky-500 text-sky-400"
                      : "text-slate-400 hover:text-slate-300"
                  }`}
                >
                  Posts
                </button>
                <button
                  onClick={() => setFilter("profile-comments")}
                  className={`pb-1 ${
                    filter === "profile-comments"
                      ? "border-b-2 border-sky-500 text-sky-400"
                      : "text-slate-400 hover:text-slate-300"
                  }`}
                >
                  Comments
                </button>
              </div>
            </div>
          )}

          {/* Create Post Button (inside profile) */}
          {isOwnProfile && filter === "profile-posts" && (
            <div className="mb-6">
              <button
                onClick={handleNewPostClick}
                className="px-4 py-2 bg-sky-500 text-slate-900 rounded font-medium hover:bg-sky-400 transition"
              >
                + Create Post
              </button>
            </div>
          )}

          {/* New Post Form */}
          {showNewPost && (
            <div className="mb-6 bg-slate-800 p-4 rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Create new post</h3>
              <form onSubmit={handleSubmitNewPost} className="space-y-3">
                <div>
                  <label className="block text-sm mb-1">Title</label>
                  <input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Body</label>
                  <textarea
                    value={newBody}
                    onChange={(e) => setNewBody(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-sky-500 text-slate-900 font-semibold"
                  >
                    Publish
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelNewPost}
                    className="px-4 py-2 rounded bg-transparent border border-slate-600"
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
                  const authorName =
                    usersMap[p.author]?.username || p.username || p.author;
                  return (
                    <article
                      key={p.id}
                      className="bg-gray-800 p-5 rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-700 w-full max-w-4xl mx-auto cursor-pointer group"
                    >
                      <div onClick={() => handlePostClick(p)} className="mb-4">
                        <div className="flex items-start justify-between">
                          <h3 className="text-2xl font-semibold mb-2 group-hover:text-sky-400">
                            {p.title}
                          </h3>
                          {p.author === currentUser &&
                            (filter === "all" ||
                              filter.startsWith("profile")) && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeletePost(p.id);
                                }}
                                className="ml-4 text-xs text-red-400 hover:text-red-300"
                              >
                                Delete
                              </button>
                            )}
                        </div>
                        <div className="text-sm text-slate-400 mb-3">
                          by{" "}
                          <span
                            className="hover:underline cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewProfile(p.author);
                            }}
                          >
                            {authorName}
                          </span>
                        </div>
                        <p className="text-slate-200 leading-relaxed break-words">
                          {p.body}
                        </p>
                      </div>
                      <div className="flex items-center justify-end pt-2 border-t border-gray-700">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePostClick(p);
                          }}
                          className="flex items-center gap-2 text-sky-400 hover:text-sky-300 text-sm"
                        >
                          <MessageCircle size={16} />
                          Add Comment
                        </button>
                      </div>
                    </article>
                  );
                })
              ) : filter.startsWith("profile") ? (
                <div className="text-center py-12">
                  <p className="text-xl text-slate-400">
                    No posts yet from this user
                  </p>
                  {isOwnProfile && (
                    <button
                      onClick={handleNewPostClick}
                      className="mt-4 px-4 py-2 bg-sky-500 text-slate-900 rounded font-medium hover:bg-sky-400 transition"
                    >
                      Create your first post
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Post Details Modal */}
        {selectedPost && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-gray-800 p-6 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold">{selectedPost.title}</h2>
                <button
                  onClick={handleClosePostDetails}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="text-sm text-slate-400 mb-4">
                by{" "}
                <span
                  className="hover:underline cursor-pointer"
                  onClick={() => {
                    handleViewProfile(selectedPost.author);
                    handleClosePostDetails();
                  }}
                >
                  {usersMap[selectedPost.author]?.username || selectedPost.username || selectedPost.author}
                </span>
              </div>

              <p className="text-slate-200 leading-relaxed mb-8">
                {selectedPost.body}
              </p>

              <div className="border-t border-gray-700 pt-6">
                <h3 className="text-lg font-semibold mb-4">Comments</h3>
                
                <form onSubmit={handleAddComment} className="mb-6">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600 mb-2"
                    rows={3}
                  />
                  <button
                    type="submit"
                    disabled={!newComment.trim()}
                    className="px-4 py-2 bg-sky-500 text-slate-900 rounded font-medium hover:bg-sky-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Post Comment
                  </button>
                </form>

                <div className="space-y-4">
                  {(loadComments()[selectedPost.id] || []).map((comment) => (
                    <div key={comment.id} className="bg-gray-700/50 p-4 rounded">
                      <div className="text-sm text-slate-400 mb-2">
                        {usersMap[comment.author]?.username || comment.author} •{" "}
                        {new Date(comment.timestamp).toLocaleDateString()}
                      </div>
                      <p className="text-slate-200">{comment.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
