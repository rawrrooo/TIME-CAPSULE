import { useAuth0 } from '@auth0/auth0-react';
import './Profile.css';

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  if (isLoading) return <p>Loading...</p>;
  if (!isAuthenticated || !user) return <p>User not authenticated.</p>;

  return (
    <>
      <div className="user-profile-title">
        <h2>My Profile</h2>
      </div>
      <div className="user-profile-horizontal">
        <div className="user-details">
          <div className="detail-row">
            <div className="label">Name:</div>
            <div className="value">{user.name}</div>
          </div>
          <div className="detail-row">
            <div className="label">Email:</div>
            <div className="value">{user.email}</div>
          </div>
        </div>

        <div className="user-picture">
          <img src={user.picture} alt="User profile" />
          {console.log(user.picture)}
        </div>
      </div>
    </>
  );
}
