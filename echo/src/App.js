import "./App.css";
import { useState } from "react";
import AuthForm from "./AuthForm";
import Dashboard from "./Dashboard";

function App() {
  const [user, setUser] = useState(null);

  function handleAuthSuccess(email) {
    setUser(email);
  }

  function handleSignOut() {
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {!user ? (
        // Jika belum login, tampilkan form login/register di tengah layar
        <div className="flex items-center justify-center min-h-screen">
          <AuthForm onAuthSuccess={handleAuthSuccess} />
        </div>
      ) : (
        <>
          {/* HEADER */}
          <header className="flex items-center justify-between px-8 py-4 bg-gray-800 border-b border-gray-700">
            {/* Logo */}
            <h1 className="text-2xl font-bold text-white">echo</h1>

            {/* Search Bar */}
            <div className="flex-1 flex justify-center">
              <input
                type="text"
                placeholder="Search posts, authors..."
                className="w-1/2 bg-gray-700 text-white px-4 py-2 rounded-full focus:outline-none focus:ring focus:ring-blue-500"
              />
            </div>
            <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-700/40 hover:bg-gray-700 transition text-sm"
            >
              Sign Out
            </button>
            

            {/* Right space / placeholder (optional) */}
            <div className="w-24"></div>
          </header>

          {/* MAIN CONTENT */}
          <main className>
            {/* Sidebar */}
              <Dashboard currentUser={user} onSignOut={handleSignOut} />
            {/* Center content */}
            
          </main>
        </>
      )}
    </div>
  );
}

export default App;
