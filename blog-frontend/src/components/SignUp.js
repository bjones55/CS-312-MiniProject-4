import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function SignUp() {
  const [formData, setFormData] = useState({
    userid: '',
    password: '',
    name: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await axios.post('/api/signup', formData);
      
      if (response.data.success) {
        alert('Registration successful! Please sign in.');
        navigate('/signin');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Signup failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card">
          <div className="card-body">
            <h2 className="card-title text-center mb-4">Sign Up</h2>
            
            {error && <div className="alert alert-danger">{error}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="userid" className="form-label">User ID</label>
                <input
                  type="text"
                  className="form-control"
                  id="userid"
                  name="userid"
                  value={formData.userid}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary w-100"
                disabled={submitting}
              >
                {submitting ? 'Signing Up...' : 'Sign Up'}
              </button>
            </form>
            
            <div className="text-center mt-3">
              <p>Already have an account? <Link to="/signin">Sign In</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignUp;

