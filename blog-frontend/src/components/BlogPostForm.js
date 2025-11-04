import React, { useState } from 'react';
import axios from 'axios';

function BlogPostForm({ onPostCreated }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await axios.post('/api/posts', { title, body });
      
      if (response.data.success) {
        onPostCreated(response.data.post);
        setTitle('');
        setBody('');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h3 className="card-title">Create New Post</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">Title</label>
            <input
              type="text"
              className="form-control"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={submitting}
            />
          </div>
          
          <div className="mb-3">
            <label htmlFor="body" className="form-label">Content</label>
            <textarea
              className="form-control"
              id="body"
              rows="5"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              disabled={submitting}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Creating...' : 'Create Post'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BlogPostForm;

