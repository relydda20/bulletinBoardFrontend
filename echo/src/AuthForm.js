import React, { useState, useEffect } from 'react';
    

const STORAGE_KEY = 'echo-demo-users';

function loadUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export default function AuthForm({ onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [emailOrUsername, setEmailOrUsername] = useState(''); // used for sign-in
  const [email, setEmail] = useState(''); // used for sign-up
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState(null);
  const [users, setUsers] = useState({});

  useEffect(() => {
    setUsers(loadUsers());
  }, []);

  const switchMode = (m) => {
    setMode(m);
    setMessage(null);
    setEmail('');
    setUsername('');
    setPassword('');
    setConfirm('');
    setEmailOrUsername(''); // reset sign-in field too
  };

  const validateEmail = (e) => /\S+@\S+\.\S+/.test(e);

  function handleSignup(e) {
    e.preventDefault();
    setMessage(null);
    if (!email || !username || !password || !confirm) {
      setMessage({ type: 'error', text: 'Please fill all fields.' });
      return;
    }
    // basic username validation: 3-20 chars, letters, numbers, underscores
    const usernamePattern = /^[A-Za-z0-9_]{3,20}$/;
    if (!usernamePattern.test(username)) {
      setMessage({ type: 'error', text: 'Username must be 3-20 characters and may contain letters, numbers, and underscores.' });
      return;
    }
    if (!validateEmail(email)) {
      setMessage({ type: 'error', text: 'Please enter a valid email.' });
      return;
    }
    if (password.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }
    if (password !== confirm) {
      setMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    const normalized = email.toLowerCase();
    if (users[normalized]) {
      setMessage({ type: 'error', text: 'An account with that email already exists.' });
      return;
    }
    // ensure username uniqueness (case-insensitive)
    const usernameTaken = Object.values(users).some((u) => u.username && u.username.toLowerCase() === username.toLowerCase());
    if (usernameTaken) {
      setMessage({ type: 'error', text: 'That username is already taken. Please choose another.' });
      return;
    }
    const next = { ...users, [normalized]: { password, username } };
    saveUsers(next);
    setUsers(next);
    setMessage({ type: 'success', text: 'Account created. You are signed in.' });
    if (typeof onAuthSuccess === 'function') onAuthSuccess(normalized);
  }

  function handleSignin(e) {
    e.preventDefault();
    setMessage(null);
    if (!emailOrUsername || !password) {
      setMessage({ type: 'error', text: 'Please fill in both fields.' });
      return;
    }

    let account = null;
    const input = emailOrUsername.trim();

    // Case 1: Input looks like an email
    if (validateEmail(input)) {
      const normalizedEmail = input.toLowerCase();
      account = users[normalizedEmail];
      if (account) {
        // Found by email
        if (account.password === password) {
          setMessage({ type: 'success', text: 'Signed in successfully.' });
          if (typeof onAuthSuccess === 'function') onAuthSuccess(normalizedEmail);
          return;
        }
      }
    }

    // Case 2: Try to find by username (case-insensitive)
    const matchedUser = Object.entries(users).find(([email, user]) => 
      user.username && user.username.toLowerCase() === input.toLowerCase()
    );

    if (matchedUser) {
      const [emailKey, userObj] = matchedUser;
      if (userObj.password === password) {
        setMessage({ type: 'success', text: 'Signed in successfully.' });
        if (typeof onAuthSuccess === 'function') onAuthSuccess(emailKey);
        return;
      }
    }

    // If we get here, no match or wrong password
    setMessage({ type: 'error', text: 'Invalid email/username or password.' });
  }

  return (
    <div className="max-w-md w-full bg-gray-800/60 p-6 rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold mb-4">{mode === 'signin' ? 'Sign In' : 'Create account'}</h1>

      <div className="flex gap-2 mb-4">
        <button
          className={`flex-1 py-2 rounded ${mode === 'signin' ? 'bg-sky-400 text-slate-900 font-semibold' : 'bg-transparent border border-slate-600 text-white'}`}
          onClick={() => switchMode('signin')}
          aria-pressed={mode === 'signin'}
        >
          Log In
        </button>
        <button
          className={`flex-1 py-2 rounded ${mode === 'signup' ? 'bg-sky-400 text-slate-900 font-semibold' : 'bg-transparent border border-slate-600 text-white'}`}
          onClick={() => switchMode('signup')}
          aria-pressed={mode === 'signup'}
        >
          Sign Up
        </button>
      </div>

      <form className="space-y-3" onSubmit={mode === 'signin' ? handleSignin : handleSignup}>
        {mode === 'signin' ? (
          <div>
            <label className="block text-sm mb-1">Email or Username</label>
            <input
              className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
              type="text"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>
        ) : (
          <>
            <div>
              <label className="block text-sm mb-1">Email</label>
              <input
                className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Username</label>
              <input
                className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-sm mb-1">Password</label>
          <input
            className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          />
        </div>

        {mode === 'signup' && (
          <div>
            <label className="block text-sm mb-1">Confirm Password</label>
            <input
              className="w-full px-3 py-2 rounded bg-slate-700 border border-slate-600"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
        )}

        <div>
          <button type="submit" className="w-full py-2 rounded bg-sky-500 text-slate-900 font-semibold">
            {mode === 'signin' ? 'Sign In' : 'Create account'}
          </button>
        </div>
      </form>

      {message && (
        <div className={`mt-3 p-2 rounded ${message.type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>
          {message.text}
        </div>
      )}
      
      <div className="mt-4">
        <button
          type="button"
          onClick={() => {
            // backendnya disini
            console.log("Google Sign-In clicked");
            setMessage({ type: 'info', text: 'Google Sign-In clicked (belum terhubung ke backend)' });
          }}
          className="w-full py-2 rounded bg-white text-slate-900 font-semibold flex items-center justify-center gap-2 hover:bg-gray-100 transition"
        >
          <img
            src="https://developers.google.com/identity/images/g-logo.png"
            alt="Google"
            className="w-5 h-5"
          />
          Sign in with Google
        </button>
      </div>

      <div className="mt-3 text-sm text-slate-300">
        <strong>Demo:</strong> Accounts are stored locally in your browser for this demo.
      </div>
    </div>
  );
}