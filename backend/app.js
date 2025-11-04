const express = require('express');
const app = express();
const path = require('path');
const { Pool } = require('pg');
const session = require('express-session');
const cors = require('cors');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'BlogDB',
  password: '',
  port: 5432,
});

// Enable CORS for React frontend
app.use(cors({
  origin: 'http://localhost:3001',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session setup
app.use(session({
  secret: 'blog_secret',
  resave: false,
  saveUninitialized: true,
  cookie: { 
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// API: Get current user session
app.get('/api/user', (req, res) => {
  if (req.session.user) {
    res.json({ user: req.session.user });
  } else {
    res.json({ user: null });
  }
});

// API: Get all blogs
app.get('/api/blogs', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM blogs ORDER BY datecreated DESC');
    res.json({ posts: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch blogs' });
  }
});

// API: Signup
app.post('/api/signup', async (req, res) => {
  const { userid, password, name } = req.body;
  
  try {
    const exists = await pool.query('SELECT * FROM users WHERE userid = $1', [userid]);
    
    if (exists.rows.length > 0) {
      return res.status(400).json({ error: 'UserID already taken' });
    }
    
    await pool.query('INSERT INTO users (userid, password, name) VALUES ($1, $2, $3)', 
      [userid, password, name]);
    
    res.json({ success: true, message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Signup failed' });
  }
});

// API: Signin
app.post('/api/signin', async (req, res) => {
  const { userid, password } = req.body;
  
  try {
    const result = await pool.query('SELECT * FROM users WHERE userid = $1 AND password = $2', 
      [userid, password]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    req.session.user = result.rows[0];
    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Signin failed' });
  }
});

// API: Signout
app.post('/api/signout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to sign out' });
    }
    res.json({ success: true });
  });
});

// API: Create post
app.post('/api/posts', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  const { title, body } = req.body;
  
  try {
    const result = await pool.query(
      'INSERT INTO blogs (creatorname, creatoruserid, title, body, datecreated) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [req.session.user.name, req.session.user.userid, title, body, new Date()]
    );
    
    res.json({ success: true, post: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// API: Get single post
app.get('/api/posts/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM blogs WHERE blogid = $1', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const post = result.rows[0];
    const canEdit = req.session.user && post.creatoruserid === req.session.user.userid;
    
    res.json({ post: result.rows[0], canEdit });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// API: Update post
app.put('/api/posts/:id', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  const { title, body } = req.body;
  
  try {
    const postResult = await pool.query('SELECT * FROM blogs WHERE blogid = $1', [req.params.id]);
    
    if (postResult.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const post = postResult.rows[0];
    
    if (post.creatoruserid !== req.session.user.userid) {
      return res.status(403).json({ error: 'Not authorized to edit this post' });
    }
    
    const result = await pool.query(
      'UPDATE blogs SET title=$1, body=$2 WHERE blogid=$3 RETURNING *',
      [title, body, req.params.id]
    );
    
    res.json({ success: true, post: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// API: Delete post
app.delete('/api/posts/:id', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  try {
    const postResult = await pool.query('SELECT * FROM blogs WHERE blogid = $1', [req.params.id]);
    
    if (postResult.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const post = postResult.rows[0];
    
    if (post.creatoruserid !== req.session.user.userid) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }
    
    await pool.query('DELETE FROM blogs WHERE blogid=$1', [req.params.id]);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
