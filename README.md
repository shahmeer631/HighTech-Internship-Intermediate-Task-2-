# Blog CRUD API with JWT Authentication

A comprehensive RESTful API for managing blog posts with JWT-based authentication, search functionality, and proper error handling.

## 🚀 Features

- **Full CRUD Operations**: Create, Read, Update, and Delete blog posts
- **JWT Authentication**: Secure endpoints with JSON Web Tokens
- **Search & Filtering**: Advanced search with pagination and sorting
- **Input Validation**: Comprehensive request validation and sanitization
- **Error Handling**: Structured error responses with proper HTTP status codes
- **Security**: Rate limiting, CORS, and Helmet security headers
- **Database**: SQLite with proper indexing and foreign key constraints
- **Modular Architecture**: Clean separation of concerns (routes, controllers, middleware, services)

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite3
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting
- **Environment**: dotenv

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## 🚀 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blog-crud-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # Copy the config file
   cp config.env .env
   
   # Edit .env with your configuration
   PORT=3000
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=24h
   ```

4. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

The API will be available at `http://localhost:3000`

## 🔐 Default Admin User

A default admin user is automatically created:
- **Username**: `admin`
- **Password**: `admin123`
- **Email**: `admin@blog.com`

⚠️ **Important**: Change these credentials in production!

## 📚 API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "SecurePass123"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "username": "johndoe",
      "email": "john@example.com"
    },
    "token": "jwt-token-here"
  }
}
```

### Blog Posts

#### Create Post (Protected)
```http
POST /api/posts
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "title": "My First Blog Post",
  "content": "This is the content of my first blog post..."
}
```

#### Get All Posts (Public)
```http
GET /api/posts?page=1&limit=10&q=search&author=username&sortBy=created_at&sortOrder=desc
```

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Posts per page (default: 10, max: 100)
- `q`: Search query in title and content
- `author`: Filter by author username
- `sortBy`: Sort field (created_at, updated_at, title, author_username)
- `sortOrder`: Sort direction (asc, desc)

#### Get Single Post (Public)
```http
GET /api/posts/:id
```

#### Update Post (Protected)
```http
PUT /api/posts/:id
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content..."
}
```

#### Delete Post (Protected)
```http
DELETE /api/posts/:id
Authorization: Bearer <jwt-token>
```

#### Get Posts by Author (Public)
```http
GET /api/posts/author/:username?page=1&limit=10
```

## 🔒 Authentication

Protected endpoints require a valid JWT token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "details": "Additional error details",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/posts"
}
```

## 🚨 HTTP Status Codes

- `200` - OK (Success)
- `201` - Created (Resource created)
- `400` - Bad Request (Validation error)
- `401` - Unauthorized (Authentication required)
- `403` - Forbidden (Access denied)
- `404` - Not Found (Resource not found)
- `409` - Conflict (Resource conflict)
- `500` - Internal Server Error

## 🧪 Testing the API

### Using cURL

1. **Register a new user**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","email":"test@example.com","password":"TestPass123"}'
   ```

2. **Login**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","password":"TestPass123"}'
   ```

3. **Create a post** (use token from login):
   ```bash
   curl -X POST http://localhost:3000/api/posts \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <your-token>" \
     -d '{"title":"Test Post","content":"This is a test post"}'
   ```

4. **Get all posts**:
   ```bash
   curl http://localhost:3000/api/posts
   ```

### Using Postman

Import the following collection structure:

```json
{
  "info": {
    "name": "Blog API",
    "description": "Complete CRUD operations for blog posts"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/api/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"testuser\",\n  \"email\": \"test@example.com\",\n  \"password\": \"TestPass123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/api/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"testuser\",\n  \"password\": \"TestPass123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            }
          }
        }
      ]
    },
    {
      "name": "Posts",
      "item": [
        {
          "name": "Create Post",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/api/posts",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{authToken}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"title\": \"My First Post\",\n  \"content\": \"This is the content of my first post.\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            }
          }
        },
        {
          "name": "Get All Posts",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/api/posts"
          }
        },
        {
          "name": "Get Single Post",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/api/posts/{{postId}}"
          }
        },
        {
          "name": "Update Post",
          "request": {
            "method": "PUT",
            "url": "{{baseUrl}}/api/posts/{{postId}}",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{authToken}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"title\": \"Updated Title\",\n  \"content\": \"Updated content.\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            }
          }
        },
        {
          "name": "Delete Post",
          "request": {
            "method": "DELETE",
            "url": "{{baseUrl}}/api/posts/{{postId}}",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{authToken}}"
              }
            ]
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    },
    {
      "key": "authToken",
      "value": "your-jwt-token-here"
    },
    {
      "key": "postId",
      "value": "post-uuid-here"
    }
  ]
}
```

## 🏗 Project Structure

```
blog-crud-api/
├── middleware/
│   ├── auth.js          # JWT authentication middleware
│   ├── errorHandler.js  # Global error handling
│   └── validation.js    # Request validation
├── routes/
│   ├── auth.js          # Authentication routes
│   └── posts.js         # Blog post routes
├── services/
│   └── database.js      # Database connection and initialization
├── config.env           # Environment configuration
├── package.json         # Dependencies and scripts
├── server.js            # Main server file
└── README.md            # This file
```

## 🔧 Configuration Options

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment mode | development |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | Token expiration | 24h |
| `DB_PATH` | Database file path | ./blog.db |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔍 Search & Filtering Examples

### Search by keyword
```
GET /api/posts?q=javascript
```

### Filter by author
```
GET /api/posts?author=john
```

### Pagination
```
GET /api/posts?page=2&limit=5
```

### Sorting
```
GET /api/posts?sortBy=title&sortOrder=asc
```

### Combined filters
```
GET /api/posts?q=react&author=john&page=1&limit=10&sortBy=created_at&sortOrder=desc
```

## 🛡 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Comprehensive request validation
- **SQL Injection Prevention**: Parameterized queries
- **Rate Limiting**: Prevents abuse
- **CORS**: Configurable cross-origin requests
- **Helmet**: Security headers
- **Environment Variables**: Sensitive data protection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the error logs
2. Verify your environment configuration
3. Ensure all dependencies are installed
4. Check the API documentation above

## 🔮 Future Enhancements

- [ ] User roles and permissions
- [ ] File uploads for images
- [ ] Comments system
- [ ] Categories and tags
- [ ] Email notifications
- [ ] API rate limiting per user
- [ ] Database migrations
- [ ] Unit and integration tests
- [ ] Swagger/OpenAPI documentation
- [ ] GraphQL support
"# HighTech-Internship-Intermediate-Task-2-" 
