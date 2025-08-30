const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('../services/database');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { 
  validatePostCreation, 
  validatePostUpdate, 
  validatePostId, 
  validateSearchQuery 
} = require('../middleware/validation');
const { 
  ValidationError, 
  NotFoundError, 
  ForbiddenError 
} = require('../middleware/errorHandler');

const router = express.Router();

// Create a new blog post (requires authentication)
router.post('/', authenticateToken, validatePostCreation, (req, res, next) => {
  try {
    const { title, content } = req.body;
    const { id: authorId, username: authorUsername } = req.user;
    const postId = uuidv4();
    const db = getDatabase();

    db.run(
      'INSERT INTO posts (id, title, content, author_id, author_username) VALUES (?, ?, ?, ?, ?)',
      [postId, title, content, authorId, authorUsername],
      function(err) {
        if (err) {
          return next(err);
        }

        // Fetch the created post
        db.get('SELECT * FROM posts WHERE id = ?', [postId], (err, post) => {
          if (err) {
            return next(err);
          }

          res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: post
          });
        });
      }
    );
  } catch (error) {
    next(error);
  }
});

// Get all posts with search, pagination, and filtering
router.get('/', optionalAuth, validateSearchQuery, (req, res, next) => {
  try {
    const { 
      q: searchQuery, 
      page = 1, 
      limit = 10, 
      author, 
      sortBy = 'created_at', 
      sortOrder = 'desc' 
    } = req.query;

    const offset = (page - 1) * limit;
    const db = getDatabase();

    // Build WHERE clause for search and filtering
    let whereClause = 'WHERE 1=1';
    let params = [];

    if (searchQuery) {
      whereClause += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${searchQuery}%`, `%${searchQuery}%`);
    }

    if (author) {
      whereClause += ' AND author_username LIKE ?';
      params.push(`%${author}%`);
    }

    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) as total FROM posts ${whereClause}`;
    
    db.get(countQuery, params, (err, countResult) => {
      if (err) {
        return next(err);
      }

      const totalPosts = countResult.total;
      const totalPages = Math.ceil(totalPosts / limit);

      // Get posts with pagination and sorting
      const postsQuery = `
        SELECT * FROM posts 
        ${whereClause} 
        ORDER BY ${sortBy} ${sortOrder.toUpperCase()} 
        LIMIT ? OFFSET ?
      `;

      db.all(postsQuery, [...params, limit, offset], (err, posts) => {
        if (err) {
          return next(err);
        }

        // Add user-specific data if authenticated
        if (req.user) {
          posts.forEach(post => {
            post.isAuthor = post.author_id === req.user.id;
            post.canEdit = post.isAuthor;
            post.canDelete = post.isAuthor;
          });
        }

        res.status(200).json({
          success: true,
          message: 'Posts retrieved successfully',
          data: {
            posts,
            pagination: {
              currentPage: parseInt(page),
              totalPages,
              totalPosts,
              limit: parseInt(limit),
              hasNextPage: page < totalPages,
              hasPrevPage: page > 1
            },
            search: {
              query: searchQuery || null,
              author: author || null,
              sortBy,
              sortOrder
            }
          }
        });
      });
    });
  } catch (error) {
    next(error);
  }
});

// Get a single post by ID
router.get('/:id', optionalAuth, validatePostId, (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    db.get('SELECT * FROM posts WHERE id = ?', [id], (err, post) => {
      if (err) {
        return next(err);
      }

      if (!post) {
        return next(new NotFoundError('Post not found'));
      }

      // Add user-specific data if authenticated
      if (req.user) {
        post.isAuthor = post.author_id === req.user.id;
        post.canEdit = post.isAuthor;
        post.canDelete = post.isAuthor;
      }

      res.status(200).json({
        success: true,
        message: 'Post retrieved successfully',
        data: post
      });
    });
  } catch (error) {
    next(error);
  }
});

// Update an existing post (requires authentication and ownership)
router.put('/:id', authenticateToken, validatePostId, validatePostUpdate, (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const { id: userId } = req.user;
    const db = getDatabase();

    // Check if post exists and user owns it
    db.get('SELECT author_id FROM posts WHERE id = ?', [id], (err, post) => {
      if (err) {
        return next(err);
      }

      if (!post) {
        return next(new NotFoundError('Post not found'));
      }

      if (post.author_id !== userId) {
        return next(new ForbiddenError('You can only edit your own posts'));
      }

      // Build update query dynamically
      let updateFields = [];
      let updateParams = [];

      if (title !== undefined) {
        updateFields.push('title = ?');
        updateParams.push(title);
      }

      if (content !== undefined) {
        updateFields.push('content = ?');
        updateParams.push(content);
      }

      if (updateFields.length === 0) {
        return next(new ValidationError('No fields to update'));
      }

      updateFields.push('updated_at = CURRENT_TIMESTAMP');
      updateParams.push(id);

      const updateQuery = `UPDATE posts SET ${updateFields.join(', ')} WHERE id = ?`;

      db.run(updateQuery, updateParams, function(err) {
        if (err) {
          return next(err);
        }

        if (this.changes === 0) {
          return next(new NotFoundError('Post not found'));
        }

        // Fetch the updated post
        db.get('SELECT * FROM posts WHERE id = ?', [id], (err, updatedPost) => {
          if (err) {
            return next(err);
          }

          res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            data: updatedPost
          });
        });
      });
    });
  } catch (error) {
    next(error);
  }
});

// Delete a post (requires authentication and ownership)
router.delete('/:id', authenticateToken, validatePostId, (req, res, next) => {
  try {
    const { id } = req.params;
    const { id: userId } = req.user;
    const db = getDatabase();

    // Check if post exists and user owns it
    db.get('SELECT author_id FROM posts WHERE id = ?', [id], (err, post) => {
      if (err) {
        return next(err);
      }

      if (!post) {
        return next(new NotFoundError('Post not found'));
      }

      if (post.author_id !== userId) {
        return next(new ForbiddenError('You can only delete your own posts'));
      }

      // Delete the post
      db.run('DELETE FROM posts WHERE id = ?', [id], function(err) {
        if (err) {
          return next(err);
        }

        if (this.changes === 0) {
          return next(new NotFoundError('Post not found'));
        }

        res.status(200).json({
          success: true,
          message: 'Post deleted successfully',
          data: {
            id,
            deletedAt: new Date().toISOString()
          }
        });
      });
    });
  } catch (error) {
    next(error);
  }
});

// Get posts by author (public endpoint)
router.get('/author/:username', optionalAuth, (req, res, next) => {
  try {
    const { username } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const db = getDatabase();

    // Get total count
    db.get('SELECT COUNT(*) as total FROM posts WHERE author_username = ?', [username], (err, countResult) => {
      if (err) {
        return next(err);
      }

      const totalPosts = countResult.total;
      const totalPages = Math.ceil(totalPosts / limit);

      // Get posts by author
      db.all(
        'SELECT * FROM posts WHERE author_username = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [username, limit, offset],
        (err, posts) => {
          if (err) {
            return next(err);
          }

          // Add user-specific data if authenticated
          if (req.user) {
            posts.forEach(post => {
              post.isAuthor = post.author_id === req.user.id;
              post.canEdit = post.isAuthor;
              post.canDelete = post.isAuthor;
            });
          }

          res.status(200).json({
            success: true,
            message: `Posts by ${username} retrieved successfully`,
            data: {
              posts,
              author: username,
              pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalPosts,
                limit: parseInt(limit),
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
              }
            }
          });
        }
      );
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
