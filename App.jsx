import React, { useState, useEffect } from 'react';
import Canvas from './components/Canvas';
import Toolbar from './components/Toolbar';
import UserList from './components/UserList';
import Auth from './components/Auth';
import { apiService } from './services/api';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [currentRoom, setCurrentRoom] = useState('room1');
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      apiService.setAuthToken(token);
      setUser({ token });
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('token', userData.access_token);
    apiService.setAuthToken(userData.access_token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    apiService.setAuthToken(null);
  };

  const handleUserUpdate = (users) => {
    setConnectedUsers(users);
  };

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>AI Collaborative Diagramming</h1>
        <div className="header-controls">
          <span>Room: {currentRoom}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>
      
      <div className="app-content">
        <div className="left-panel">
          <Toolbar />
          <UserList users={connectedUsers} />
        </div>
        
        <div className="canvas-container">
          <Canvas 
            roomId={currentRoom}
            user={user}
            onUserUpdate={handleUserUpdate}
          />
        </div>
      </div>
    </div>
  );
}

export default App;