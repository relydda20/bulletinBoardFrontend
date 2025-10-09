import React, { useState, useEffect } from 'react';

const POSTS_KEY = 'echo-demo-posts';
const USERS_KEY = 'echo-demo-users';

function loadPosts() {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('Failed to load posts:', e);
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

export default function Dashboard({ currentUser, onSignOut }) {
  const [posts, setPosts] = useState([]);
  const [showNewPost, setShowNewPost] = useState(false);
  const [filter, setFilter] = useState('all'); // Change to: 'all' | 'profile' | 'post-detail'
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [commentInputs, setCommentInputs] = useState({});
  const [profileUser, setProfileUser] = useState(currentUser); // Current profile being viewed
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [currentPost, setCurrentPost] = useState(null);
  const [focusComment, setFocusComment] = useState(false);
  const [previousFilter, setPreviousFilter] = useState('all');

  useEffect(() => {
    let data = loadPosts();
    if (!data) {
      data = [
        { 
          id: 1, 
          author: 'alice@example.com', 
          title: 'Hello world', 
          body: 'This is my first post on Echo.',
          comments: [] 
        },
        { 
          id: 2, 
          author: 'bob@example.com', 
          title: 'React tips', 
          body: 'Here are some small React tips and tricks.',
          comments: [] 
        },
      ];
      savePosts(data);
    }
    setPosts(data);
  }, []);

  useEffect(() => {
    const users = loadUsers();
    // Initialize current user's profile if missing
    if (currentUser && (!users[currentUser] || users[currentUser].username === undefined)) {
      const defaultUsername = currentUser.split('@')[0] || currentUser;
      users[currentUser] = { 
        ...users[currentUser], 
        username: defaultUsername,
        bio: users[currentUser]?.bio || ''
      };
      saveUsers(users);
    }
    // Set initial edit values
    if (users[currentUser]) {
      setEditUsername(users[currentUser].username || '');
      setEditBio(users[currentUser].bio || '');
    }
  }, [currentUser]);

  useEffect(() => {
    const onStorage = () => {
      const updated = loadPosts();
      if (updated) setPosts(updated);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleNewPostClick = () => {
    setShowNewPost(true);
    setFilter('all');
  };

  const handleCancelNewPost = () => {
    setShowNewPost(false);
    setNewTitle('');
    setNewBody('');
  };

  
  const handleSubmitNewPost = (e) => {
    e.preventDefault();
    const nextId = posts && posts.length ? Math.max(...posts.map((x) => x.id)) + 1 : 1;
    const users = loadUsers();
    const username = users[currentUser]?.username || currentUser.split('@')[0] || 'User';
    const post = { 
      id: nextId, 
      author: currentUser, 
      username, 
      title: newTitle || 'Untitled', 
      body: newBody || '', 
      comments: [] 
    };
    const next = [post, ...(posts || [])];
    setPosts(next);
    savePosts(next);
    setShowNewPost(false);
    setNewTitle('');
    setNewBody('');
    // Go to current user's profile after posting
    setProfileUser(currentUser);
    setFilter('profile');
  };

  const handleShowAll = () => {
    setFilter('all');
    setShowNewPost(false);
  };
  
  const handleViewProfile = (email) => {
    setProfileUser(email);
    setFilter('profile');
    setShowNewPost(false);
  };
  
  const handleCommentChange = (postId, value) => {
    setCommentInputs(prev => ({ ...prev, [postId]: value }));
  };
  
  const handleAddComment = (postId, e) => {
    e.preventDefault();
    const commentText = commentInputs[postId]?.trim();
    if (!commentText) return;
    
    const users = loadUsers();
    const username = users[currentUser]?.username || currentUser.split('@')[0] || 'User';
    
    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        const newComment = {
          id: Date.now(),
          author: currentUser,
          username,
          text: commentText,
          timestamp: new Date().toISOString()
        };
        return { 
          ...post, 
          comments: [...(post.comments || []), newComment] 
        };
      }
      return post;
    });
    
    setPosts(updatedPosts);
    savePosts(updatedPosts);
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };
  
  const displayed = filter === 'all' 
  ? posts 
  : posts.filter(p => p.author === profileUser);
  
  const usersMap = loadUsers();
  const profileData = usersMap[profileUser] || { 
    username: profileUser.split('@')[0] || profileUser,
    bio: ''
  };
  
  const isOwnProfile = profileUser === currentUser;
  
  const handleDeletePost = (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    const next = (posts || []).filter((p) => p.id !== id);
    setPosts(next);
    savePosts(next);
  };
  
  const handleEditProfile = () => {
    setIsEditingProfile(true);
    setEditUsername(profileData.username || '');
    setEditBio(profileData.bio || '');
  };
  
  const handleSaveProfile = (e) => {
    e.preventDefault();
    // Validate username
    const usernamePattern = /^[A-Za-z0-9_]{3,20}$/;
    if (!usernamePattern.test(editUsername)) {
      alert('Username must be 3-20 characters (letters, numbers, underscores)');
      return;
    }
    
    // Check username uniqueness
    const usernameTaken = Object.entries(usersMap).some(
      ([email, user]) => 
        email !== currentUser && 
      user.username?.toLowerCase() === editUsername.toLowerCase()
    );
    
    if (usernameTaken) {
      alert('Username already taken. Please choose another.');
      return;
    }
    
    const updatedUsers = {
      ...usersMap,
      [currentUser]: {
        ...usersMap[currentUser],
        username: editUsername,
        bio: editBio
      }
    };
    
    saveUsers(updatedUsers);
    setIsEditingProfile(false);
    
    // Update posts with new username
    const updatedPosts = posts.map(post => 
      post.author === currentUser 
      ? { ...post, username: editUsername } 
      : post
    );
    setPosts(updatedPosts);
    savePosts(updatedPosts);
  };
  
  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setEditUsername(profileData.username || '');
    setEditBio(profileData.bio || '');
  };

  const handleViewPost = (post, focusOnComment = false) => {
  setPreviousFilter(filter); // Remember where we came from
  setCurrentPost(post);
  setFilter('post-detail');
  setFocusComment(focusOnComment);
  setShowNewPost(false);
};
  
  return (
    <div className="min-h-screen bg-gray-900 text-white grid grid-cols-[20%_60%] justify-start">
  {/* Sidebar */}
  <aside className="bg-gray-800/60 border-r border-gray-700 flex flex-col justify-between py-6 px-6 sticky top-0 h-screen shadow-lg">
    <div>
      <div className="text-sm text-slate-300 mb-4">
        Signed in as
        <br />
        <strong className="block mt-1 text-white truncate">{currentUser}</strong>
      </div>

      <nav className="flex flex-col gap-3">
        <button 
          onClick={handleShowAll} 
          className={`text-left px-3 py-2 rounded-lg ${filter === 'all' ? 'bg-gray-700' : 'bg-gray-700/40 hover:bg-gray-700 transition'}`}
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
          onClick={() => handleViewProfile(currentUser)} 
          className={`text-left px-3 py-2 rounded-lg ${filter === 'profile' && profileUser === currentUser ? 'bg-gray-700' : 'bg-gray-700/40 hover:bg-gray-700 transition'}`}
        >
          Profile
        </button>
        <button 
          className="text-left px-3 py-2 rounded-lg bg-gray-700/40 hover:bg-gray-700 transition" 
          onClick={onSignOut}
        >
          Sign Out
        </button>
      </nav>
    </div>
  </aside>

  {/* Main content */}
  <main className="px-10 py-8 overflow-y-auto">
    <div className="max-w-5xl mx-auto">
      {/* ... rest of your main content remains exactly the same ... */}
          {filter === 'profile' ? (
            <div className="mb-8">
              {/* Profile Header */}
              <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-bold">{profileData.username || profileUser}</h2>
                    <p className="text-slate-400 mt-1">{profileUser}</p>
                  </div>
                  {isOwnProfile && !isEditingProfile && (
                    <button 
                      onClick={handleEditProfile}
                      className="px-4 py-2 bg-sky-500 text-slate-900 rounded font-medium hover:bg-sky-400 transition"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>
                
                {/* Bio Section */}
                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-sm mb-1">Username</label>
                      <input
                        value={editUsername}
                        onChange={(e) => setEditUsername(e.target.value)}
                        className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
                        maxLength={20}
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        3-20 characters (letters, numbers, underscores)
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Bio</label>
                      <textarea
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
                        maxLength={160}
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        {160 - editBio.length} characters remaining
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        type="submit"
                        className="px-4 py-2 bg-emerald-500 text-slate-900 rounded font-medium hover:bg-emerald-400 transition"
                      >
                        Save Changes
                      </button>
                      <button 
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-4 py-2 bg-transparent border border-slate-600 rounded hover:bg-gray-700 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4">
                    {profileData.bio ? (
                      <p className="text-slate-200 whitespace-pre-line">{profileData.bio}</p>
                    ) : isOwnProfile ? (
                      <p className="text-slate-500 italic">Add a bio to tell your story</p>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <h2 className="text-4xl font-bold mb-8">Recent Posts</h2>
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
                  <button type="submit" className="px-4 py-2 rounded bg-sky-500 text-slate-900 font-semibold">Publish</button>
                  <button type="button" onClick={handleCancelNewPost} className="px-4 py-2 rounded bg-transparent border border-slate-600">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {showNewPost && (
            <div className="max-w-5xl mx-auto mb-6 text-sm text-slate-400">Draft mode — posts are hidden while composing.</div>
          )}

          {/* Posts Section */}
          {!showNewPost && filter !== 'post-detail' && (
            <div className="grid grid-cols-1 gap-8">
              {displayed.length > 0 ? (
                displayed.map((p) => {
                  const authorName = (usersMap[p.author]?.username) 
                    ? usersMap[p.author].username 
                    : p.username || p.author;
                  
                  return (
                    <article 
                      key={p.id} 
                      className="bg-gray-800 p-5 rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-700 w-full max-w-4xl mx-auto cursor-pointer"
                      onClick={() => handleViewPost(p, false)}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-2xl font-semibold mb-2">{p.title}</h3>
                          <div 
                            className="text-sm text-slate-400 mb-3 cursor-pointer hover:text-sky-400"
                            onClick={(e) => { e.stopPropagation(); handleViewProfile(p.author); }}
                          >
                            by {authorName}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleViewPost(p, true); }}
                            className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-sm transition"
                          >
                            Comment ({p.comments?.length || 0})
                          </button>
                          {filter === 'profile' && isOwnProfile && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDeletePost(p.id); }}
                              className="text-xs text-red-400 hover:text-red-300"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-slate-200 leading-relaxed break-words mb-4">{p.body}</p>
                    </article>
                  );
                })
              ) : filter === 'profile' ? (
                <div className="text-center py-12">
                  <p className="text-xl text-slate-400">
                    {isOwnProfile 
                      ? "You haven't posted anything yet" 
                      : `${profileData.username || profileUser} hasn't posted anything yet`}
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

          {/* Post Detail View */}
          {filter === 'post-detail' && currentPost && (
            <div className="max-w-4xl mx-auto">
              <button onClick={() => {
                  setFilter(previousFilter);
                  if (previousFilter === 'profile') {
                    setProfileUser(profileUser); // Ensure correct profile is loaded
                  }
                }}
                className="mb-6 flex items-center text-sky-400 hover:text-sky-300"
              >
                ← Back to {previousFilter === 'profile' ? 'Profile' : 'Feed'}
              </button>
              
              <article className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{currentPost.title}</h1>
                    <div 
                      className="text-sm text-slate-400 cursor-pointer hover:text-sky-400"
                      onClick={() => handleViewProfile(currentPost.author)}
                    >
                      by {usersMap[currentPost.author]?.username || currentPost.username || currentPost.author}
                    </div>
                  </div>
                  {currentPost.author === currentUser && (
                    <button 
                      onClick={() => handleDeletePost(currentPost.id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Delete post
                    </button>
                  )}
                </div>
                <p className="text-slate-200 leading-relaxed break-words mb-6">{currentPost.body}</p>
                
                {/* Comments Section */}
                <div className="border-t border-gray-700 pt-6">
                  <h3 className="text-xl font-medium mb-4">Comments ({currentPost.comments?.length || 0})</h3>
                  
                  {/* Comment Form */}
                  <form 
                    onSubmit={(e) => handleAddComment(currentPost.id, e)}
                    className="flex gap-2 mb-6"
                  >
                    <input
                      type="text"
                      value={commentInputs[currentPost.id] || ''}
                      onChange={(e) => handleCommentChange(currentPost.id, e.target.value)}
                      placeholder="Write a comment..."
                      className="flex-1 px-3 py-2 rounded bg-slate-700 border border-slate-600 text-white"
                      autoFocus={focusComment}
                    />
                    <button 
                      type="submit"
                      className="px-4 py-2 bg-sky-500 text-slate-900 rounded font-medium hover:bg-sky-400 transition"
                    >
                      Post
                    </button>
                  </form>
                  
                  {/* Comments List */}
                  <div className="space-y-4">
                    {(currentPost.comments || []).map(comment => (
                      <div key={comment.id} className="bg-gray-700/30 p-3 rounded-lg">
                        <div className="flex justify-between">
                          <span 
                            className="font-medium text-sky-300 cursor-pointer hover:underline"
                            onClick={() => handleViewProfile(comment.author)}
                          >
                            {comment.username || comment.author}
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(comment.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-200">{comment.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}