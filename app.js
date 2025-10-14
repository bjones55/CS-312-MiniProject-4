const express = require('express');
const app = express();
const path = require('path');
const { Pool } = require('pg');
const session = require('express-session');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'BlogDB',
  password: '',
  port: 5432,
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Basic session setup
app.use(session({
  secret: 'blog_secret',
  resave: false,
  saveUninitialized: true,
}));

// Homepage blog feed
app.get('/', async (req, res) => {
  const result = await pool.query('SELECT * FROM blogs ORDER BY datecreated DESC');
  
  res.render('index', { posts: result.rows, user: req.session.user });
});

// Signup page
app.get('/signup', (req, res) => {
  res.render('signup');
});

// handle signup
app.post('/signup', async (req, res) => {
  const { userid, password, name } = req.body;
  const exists = await pool.query('SELECT * FROM users WHERE userid = $1', [userid]);

  if (exists.rows.length > 0) 
    {
    return res.render('signup', { error: 'UserID taken' });
  }

  await pool.query('INSERT INTO users (userid, password, name) VALUES ($1, $2, $3)', [userid, password, name]);
  res.redirect('/signin');
});

// sign-in page
app.get('/signin', (req, res) => {
  res.render('signin');
});

// handle sign-in
app.post('/signin', async (req, res) => {
  const { userid, password } = req.body;

  const result = await pool.query('SELECT * FROM users WHERE userid = $1 AND password = $2', [userid, password]);

  if (result.rows.length === 0) {
    return res.render('signin', { error: 'Invalid credentials' });
  }

  req.session.user = result.rows[0];
  res.redirect('/');
});

// handle signout
app.get('/signout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log('Error destroying session:', err);
      return res.redirect('/');
    }

    res.redirect('/');
  });
});

// create post
app.post('/posts', async (req, res) => {
  if (!req.session.user) return res.redirect('/signin');

  const { title, body } = req.body;

  await pool.query(
    'INSERT INTO blogs (creatorname, creatoruserid, title, body, datecreated) VALUES ($1, $2, $3, $4, $5)',
    [req.session.user.name, req.session.user.userid, title, body, new Date()]
  );

  res.redirect('/');
});

// edit post 
app.get('/posts/:id/edit', async (req, res) => {
  const result = await pool.query('SELECT * FROM blogs WHERE blogid = $1', [req.params.id]);

  const post = result.rows[0];
  
  if (!req.session.user || post.creatoruserid !== req.session.user.userid) return res.redirect('/');

  res.render('edit', { post });
});

// update post
app.post('/posts/:id/update', async (req, res) => {
  if (!req.session.user) return res.redirect('/signin');

  const { title, body } = req.body;
  const postResult = await pool.query('SELECT * FROM blogs WHERE blogid = $1', [req.params.id]);
  const post = postResult.rows[0];

  if (post.creatoruserid !== req.session.user.userid) return res.redirect('/');

  await pool.query(
    'UPDATE blogs SET title=$1, body=$2 WHERE blogid=$3',
    [title, body, req.params.id]
  );

  res.redirect('/');
});

// delete post
app.post('/posts/:id/delete', async (req, res) => {
  if (!req.session.user) return res.redirect('/signin');

  const postResult = await pool.query('SELECT * FROM blogs WHERE blogid = $1', [req.params.id]);
  const post = postResult.rows[0];

  if (post.creatoruserid !== req.session.user.userid) return res.redirect('/');
  
  await pool.query('DELETE FROM blogs WHERE blogid=$1', [req.params.id]);

  res.redirect('/');
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
