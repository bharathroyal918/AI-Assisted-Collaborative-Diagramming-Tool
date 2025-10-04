import React from 'react';

const UserList = ({ users }) => {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3'];

  return (
    <div className="user-list">
      <h3>Connected Users ({users.length})</h3>
      <div className="users">
        {users.map((user, index) => (
          <div key={user.id || index} className="user-item">
            <div 
              className="user-avatar" 
              style={{ backgroundColor: colors[index % colors.length] }}
            >
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="user-name">
              {user.name || `User ${index + 1}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserList;