import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import './ViewMyCapsule.css';

const ViewMyCapsules = () => {
  const { user, getAccessTokenSilently } = useAuth0();

  const [capsules, setCapsules] = useState([]);
  const [lockedCapsules, setLockedCapsules] = useState([]);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchCapsules = async () => {
    try {
      const token = await getAccessTokenSilently();

      const res = await fetch(`http://localhost:5000/api/capsules?email=${encodeURIComponent(user.email)}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch capsules');

      const [data_x, data_y] = await res.json();
      setCapsules(data_x);
      setLockedCapsules(data_y);
    } catch (err) {
      setError('Could not load capsules.');
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCapsules();
    }
  }, [user]);

  const deletePost = async (id) => {
    try {
      const token = await getAccessTokenSilently();

      const res = await fetch(`http://localhost:5000/api/capsules?id=${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Deletion failed');

      setSuccessMessage('Capsule deleted ✅');
      setTimeout(() => setSuccessMessage(''), 1000);
      await fetchCapsules();
    } catch (err) {
      setError('Capsule deletion failed.');
      console.error(err);
    }
  };

  return (
    <>
      <div className="container">
        <h2>My Time Capsules</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {capsules.length === 0 ? (
          <p>No capsules found.</p>
        ) : (
          <ul>
            {capsules.map((capsule) => (
              <li key={capsule._id}>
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
                {capsule.isPublic ? (
                  <h4>Type : Public 🌍</h4>
                ) : (
                  <h4>Type : Private 🔒</h4>
                )}
                <button onClick={() => deletePost(capsule._id)}>Delete</button>
                <hr />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="container">
        <h2>Upcoming Capsules</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {lockedCapsules.length === 0 ? (
          <p>No upcoming capsules.</p>
        ) : (
          <ul>
            {lockedCapsules.map((cp) => (
              <li key={cp._id}>
                <p><strong>Open Date:</strong> {new Date(cp.openDate).toLocaleString()}</p>
                <button onClick={() => deletePost(cp._id)}>Delete</button>
                {cp.isPublic ? (
                  <h4>Type : Public 🌍</h4>
                ) : (
                  <h4>Type : Private 🔒</h4>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default ViewMyCapsules;
