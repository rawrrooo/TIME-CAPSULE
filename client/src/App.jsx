import { useAuth0 } from '@auth0/auth0-react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Profile from './pages/Profile';
import CreateCapsule from './pages/CreateCapsule';
import ViewMyCapsule from './pages/ViewMyCapsule';
import './App.css';
import { useEffect, useState } from 'react';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);  

// Persist theme choice
useEffect(() => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    setIsDarkMode(true);
    document.body.classList.add('dark');
  }
}, []);

const toggleTheme = () => {
  setIsDarkMode(prev => {
    const newMode = !prev;
    if (newMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    return newMode;
  });
};

const { loginWithRedirect, logout, isAuthenticated, user, isLoading } = useAuth0();

  if (isLoading) return <div>Loading...</div>;



  return (
    <>

    <BrowserRouter>

      <nav>
        <div className="app-logo">
  <Link to="/" className="logo-link">
    <img
      src={"./src/assets/time.png"}
      alt="capsule-media"
      height="32"
      width="32"
      onError={(e) => {
        e.target.onerror = null;
        e.target.src = '/fallback.jpg';
      }}
    />
    <span> Memento</span>
  </Link>
  <hr />
</div>
  <div className="nav-left">
    <Link to="/">Home</Link>
    {isAuthenticated && <Link to="/profile">Profile</Link>}
    {isAuthenticated && <Link to="/create">Create Capsule</Link>}
    {isAuthenticated && <Link to="/capsule">View My Capsules</Link>}
  </div>

  <div className='logButtons'>
    <div className="theme-toggle">
  <button onClick={toggleTheme}>
    {isDarkMode ? '🌙 Dark' : '☀️ Light'}
  </button>
</div>
    {!isAuthenticated ? (
      <div className='logIn'>
      <button onClick={() => loginWithRedirect()}>Log In</button>
      </div>
    ) : (
      <div className='logOut'>
      <button onClick={() => {
        logout({ logoutParams: { returnTo: window.location.origin } });
      }}>
        Log Out
      </button>
      </div>
    )}
  </div>
</nav>


      <Routes>
        <Route path="/" element={<Home />} />
        {isAuthenticated && (
          <>
            <Route path="/profile" element={<Profile />} />
            <Route path="/create" element={<CreateCapsule />} />
            <Route path="/capsule" element={<ViewMyCapsule />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
    </>
  );
}

export default App;
