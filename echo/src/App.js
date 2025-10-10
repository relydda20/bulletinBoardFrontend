import "./App.css";
import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthForm from "./AuthForm";
import Dashboard from "./Dashboard";
import PostPage from "./PostPage";

function App() {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  function handleAuthSuccess(email) {
    setUser(email);
    setShowAuth(false);
  }

  function handleSignOut() {
    setUser(null);
  }

  return (
    <Router>
      <div className="min-h-screen bg-[#fefae0] text-gray-800">
        <header className="flex items-center justify-between px-8 py-4 bg-[#e9edc9] border-b border-[#d4a373]">
          <h1 className="text-2xl font-bold text-gray-800">echo</h1>

          <div className="flex-1 flex justify-center">
            <input
              type="text"
              placeholder="Search posts, authors..."
              className="w-1/2 bg-[#fefae0] text-gray-800 px-4 py-2 rounded-full border border-[#d4a373] focus:outline-none focus:ring focus:ring-[#d4a373] focus:border-[#d4a373] placeholder-gray-500"
            />
          </div>

          {user ? (
            <button
              onClick={handleSignOut}
              className="px-4 py-2 rounded-lg bg-[#ccd5ae] hover:bg-[#d4a373] hover:text-white transition-colors text-sm"
            >
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="px-4 py-2 rounded-lg bg-[#ccd5ae] text-gray-800 font-semibold hover:bg-[#d4a373] hover:text-white transition-colors text-sm"
            >
              Sign In
            </button>
          )}
        </header>

        <main>
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  currentUser={user}
                  onSignOut={handleSignOut}
                  onRequireAuth={() => setShowAuth(true)}
                />
              }
            />
            <Route
              path="/post/:id"
              element={
                <PostPage
                  currentUser={user}
                  onRequireAuth={() => setShowAuth(true)}
                />
              }
            />
          </Routes>
        </main>

        {showAuth && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="relative">
              <button
                onClick={() => setShowAuth(false)}
                className="absolute top-2 right-2 text-gray-400 hover:text-white"
              >
                ✕
              </button>
              <AuthForm onAuthSuccess={handleAuthSuccess} />
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}

export default App;