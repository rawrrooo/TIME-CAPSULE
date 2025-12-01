import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import './Home.css';

export default function Home() {
  const { user, isAuthenticated, isLoading, getAccessTokenSilently } = useAuth0();
  const [capsules, setCapsules] = useState([]);
  const [error, setError] = useState(null);

  // Optional: store user info in local state if needed elsewhere
  const [userEmail, setUserEmail] = useState('');

  // Sync user to backend
  useEffect(() => {
    if (isAuthenticated && user) {
      setUserEmail(user.email); // store in local state if needed
      fetch('http://localhost:5000/api/users/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: user.name, email: user.email }),
      }).catch(err => console.error('User sync failed:', err));
    }
  }, [isAuthenticated, user]);

  // Fetch public capsules
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchCapsules = async () => {
      try {
        const token = await getAccessTokenSilently();
        const res = await fetch('http://localhost:5000/api/capsules?isPublic=true', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error('Failed to fetch capsules');
        const data = await res.json();
        setCapsules(data);
      } catch (err) {
        setError('Could not load capsules.');
        console.error(err);
      }
    };

    fetchCapsules();
  }, [getAccessTokenSilently, isAuthenticated]);

  if (isLoading) return <p>Loading...</p>;

  return (
    <div className="home-container">
      <div className="home-title">
        <h2>Public Capsules</h2>
      </div>
      <div className="login-prompt">
        {!isAuthenticated && <p>Please login to see posts</p>}
      </div>
      <div>
        {error && <p className="error-message">{error}</p>}
        {isAuthenticated && capsules.length === 0 ? (
          <p>No capsules found.</p>
        ) : (
          <ul className="capsule-list">
            {capsules.map((capsule) => (
              <li className="capsule-item" key={capsule._id}>
                <h3>Posted by : {capsule.creator_name}</h3>
                <h4>{capsule.title}</h4>
                <p>{capsule.message}</p>
                <p><strong>Open Date:</strong> {new Date(capsule.openDate).toLocaleString()}</p>
                {capsule.mediaUrls.map((url, index) =>
                  url.endsWith('.mp4') ? (
                    <video key={index} src={url} controls width="300" />
                  ) : (
                    <img key={index} src={url} alt="capsule-media" width="300" />
                  )
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
