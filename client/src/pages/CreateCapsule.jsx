import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import './CreateCapsule.css';

const CreateCapsule = () => {
  const { user, getAccessTokenSilently } = useAuth0();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState('');
  const [openDate, setOpenDate] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [publicPost, setPublic] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file || !user) {
      alert('choose a file to upload')
      return;
    }
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('email', user.email); // safer than localStorage

    try {
      const res = await fetch('http://localhost:5000/api/media', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      setMediaUrl(data.url);
    } catch (err) {
      setError('Upload failed. Try again.');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    if (new Date(openDate) <= new Date()) {
    alert('Set a future time only');
    }
    else{
    try {
      const token = await getAccessTokenSilently();

      const capsuleData = {
        title,
        message,
        mediaUrls: mediaUrl ? [mediaUrl] : [],
        creator: user.email,
        creator_name : user.name,
        openDate: openDate ? new Date(openDate).toISOString() : new Date().toISOString(),
        isPublic: publicPost,
      };

      const res = await fetch('http://localhost:5000/api/capsules', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(capsuleData),
      });

      if (!res.ok) throw new Error('Creation failed');

      setSuccessMessage('Capsule Created ✅');
      setTitle('');
      setMessage('');
      setFile(null);
      setMediaUrl('');
      setOpenDate('');
    } catch (err) {
      setError('Capsule creation failed.');
      console.error(err);
    }}
  };

  return (
    <div className="create-container">
      <h2>Create Time Capsule</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group checkbox-group">
          <input
            type="checkbox"
            id="publicPost"
            checked={publicPost}
            onChange={(e) => setPublic(e.target.checked)}
          />
          <label htmlFor="publicPost">Public Capsule</label>
        </div>

        <input
          type="text"
          placeholder="Capsule Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <label>Open Date:</label>
        <input
          type="datetime-local"
          value={openDate}
          onChange={(e) => setOpenDate(e.target.value)}
          required
        />

        <input
          type="file"
          accept="image/*,video/*"
          onChange={handleFileChange}
        />

        <button
          type="button"
          className="upload-button"
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Upload Media'}
        </button>

        {mediaUrl && (
          <div>
            <p>Uploaded:</p>
            {mediaUrl.endsWith('.mp4') ? (
              <video src={mediaUrl} controls width="300" />
            ) : (
              <img src={mediaUrl} alt="Uploaded" width="300" />
            )}
          </div>
        )}

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit" disabled={uploading}>
          Create Capsule
        </button>
      </form>

      {successMessage && (
        <p className="success-message">{successMessage}</p>
      )}
    </div>
  );
};

export default CreateCapsule;
