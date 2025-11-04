import React from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function PostList({ posts, user, onPostDeleted }) {
  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await axios.delete(`/api/posts/${postId}`);
      onPostDeleted(postId);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to delete post');
    }
  };

  if (posts.length === 0) {
    return (
      <div className="alert alert-info">
        No posts yet. {user ? 'Be the first to create one!' : 'Sign in to create posts.'}
      </div>
    );
  }

  return (
    <div className="post-list">
      {posts.map((post) => (
        <div key={post.blogid} className="card mb-3">
          <div className="card-body">
            <h5 className="card-title">{post.title}</h5>
            <h6 className="card-subtitle mb-2 text-muted">
              By {post.creatorname} on {new Date(post.datecreated).toLocaleDateString()}
            </h6>
            <p className="card-text">{post.body}</p>
            
            {user && user.userid === post.creatoruserid && (
              <div className="btn-group">
                <Link 
                  to={`/posts/${post.blogid}/edit`} 
                  className="btn btn-sm btn-warning"
                >
                  Edit
                </Link>
                <button 
                  onClick={() => handleDelete(post.blogid)} 
                  className="btn btn-sm btn-danger"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default PostList;

