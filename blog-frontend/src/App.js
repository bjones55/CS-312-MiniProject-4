import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Home from './components/Home';
import SignUp from './components/SignUp';
import SignIn from './components/SignIn';
import EditPost from './components/EditPost';
import './App.css';

axios.defaults.baseURL = 'http://localhost:3000';
axios.defaults.withCredentials = true;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try 
    {
      const response = await axios.get('/api/user');
      setUser(response.data.user);
    } 
    catch (error) 
    {
      console.error('Auth check failed:', error);
    } 
    finally 
    {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try 
    {
      await axios.post('/api/signout');
      setUser(null);
    } 
    catch (error) 
    {
      console.error('Sign out failed:', error);
    }
  };

  if (loading) 
  {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        <Navbar user={user} onSignOut={handleSignOut} />
        <div className="container mt-4">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route 
              path="/signup" 
              element={!user ? <SignUp /> : <Navigate to="/" />} 
            />
            <Route 
              path="/signin" 
              element={!user ? <SignIn setUser={setUser} /> : <Navigate to="/" />} 
            />
            <Route 
              path="/posts/:id/edit" 
              element={user ? <EditPost user={user} /> : <Navigate to="/signin" />} 
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;

