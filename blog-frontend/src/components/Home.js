import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BlogPostForm from './BlogPostForm';
import PostList from './PostList';

function Home({ user }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get('/api/blogs');
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (newPost) => {
    setPosts([newPost, ...posts]);
  };

  const handlePostDeleted = (postId) => {
    setPosts(posts.filter(post => post.blogid !== postId));
  };

  if (loading) {
    return <div className="text-center mt-5">Loading posts...</div>;
  }

  return (
    <div className="home">
      <h1 className="mb-4">Blog Feed</h1>
      
      {user && <BlogPostForm onPostCreated={handlePostCreated} />}
      
      <PostList 
        posts={posts} 
        user={user} 
        onPostDeleted={handlePostDeleted} 
      />
    </div>
  );
}

export default Home;

