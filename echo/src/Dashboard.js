import React, { useState, useEffect } from 'react';

const POSTS_KEY = 'echo-demo-posts';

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

export default function Dashboard({ currentUser, onSignOut }) {
  const [posts, setPosts] = useState([]);

  // 🔹 Load data pertama kali
  useEffect(() => {
    let data = loadPosts();
    if (!data) {
      data = [
        {
          id: 1,
          author: 'alif@example.com',
          title: 'Hello KADA',
          body: 'This is my first post on Echo. Lorem ipsum dolor sit amet, consectetur adipiscing elit.'
        },
        {
          id: 2,
          author: 'bob@example.com',
          title: 'React Tips',
          body: 'Here are some small React tips and tricks that might help you write cleaner and more maintainable code.'
        },
        {
          id: 3,
          author: 'alex@example.com',
          title: 'JavaScript Tricks',
          body: 'Learn some hidden gems in JavaScript to make your coding life easier.'
        },
        {
          id: 4,
          author: 'john@example.com',
          title: 'React Hooks Deep Dive',
          body: 'Let’s explore how to use React hooks effectively for state management and side effects.'
        },
      ];
      savePosts(data);
    }
    setPosts(data);
  }, []);

  // 🔹 Auto-update ketika localStorage berubah (real-time antar tab)
  useEffect(() => {
    const handleStorageChange = () => {
      const updated = loadPosts();
      if (updated) setPosts(updated);
    };

    window.addEventListener('storage', handleStorageChange);

    // 🔹 Tambahkan auto-sync setiap 3 detik (di tab yang sama)
    const interval = setInterval(() => {
      const updated = loadPosts();
      if (updated) setPosts(updated);
    }, 3000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800/60 border-r border-gray-700 flex flex-col justify-between py-6 px-5 sticky top-0 h-screen shadow-lg">
        <div>
          <div className="text-sm text-slate-300 mb-4">
            Signed in as
            <br />
            <strong className="block mt-1 text-white truncate">{currentUser}</strong>
          </div>

          <nav className="flex flex-col gap-3">
            <button className="text-left px-3 py-2 rounded-lg bg-gray-700/40 hover:bg-gray-700 transition">
              Home
            </button>
            <button className="text-left px-3 py-2 rounded-lg bg-gray-700/40 hover:bg-gray-700 transition">
              New Post
            </button>
            <button className="text-left px-3 py-2 rounded-lg bg-gray-700/40 hover:bg-gray-700 transition">
              My Posts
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
      <main className="flex-1 px-10 py-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-bold mb-8">Recent Posts</h2>

          {/* Posts grid */}
          <div className="grid grid-cols-1 gap-8">
            {posts.map((p) => (
              <article
                key={p.id}
                className="bg-gray-800 p-5 rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-700"
              >
                <h3 className="text-2xl font-semibold mb-2">{p.title}</h3>
                <div className="text-sm text-slate-400 mb-3">by {p.author}</div>
                <p className="text-slate-200 leading-relaxed break-words">{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
