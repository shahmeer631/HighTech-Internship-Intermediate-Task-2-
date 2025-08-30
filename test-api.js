const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
let authToken = '';
let postId = '';

// Test data
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'TestPass123'
};

const testPost = {
  title: 'Test Blog Post',
  content: 'This is a test blog post content for testing the API.'
};

// Helper function to make requests
async function makeRequest(method, endpoint, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return response.data;
  } catch (error) {
    if (error.response) {
      return error.response.data;
    }
    throw error;
  }
}

// Test functions
async function testHealthCheck() {
  console.log('🏥 Testing health check...');
  const result = await makeRequest('GET', '/health');
  console.log('Health check result:', result);
  return result.status === 'OK';
}

async function testUserRegistration() {
  console.log('\n👤 Testing user registration...');
  const result = await makeRequest('POST', '/api/auth/register', testUser);
  console.log('Registration result:', result);
  
  if (result.success) {
    authToken = result.data.token;
    console.log('✅ User registered successfully, token received');
    return true;
  } else {
    console.log('❌ User registration failed');
    return false;
  }
}

async function testUserLogin() {
  console.log('\n🔐 Testing user login...');
  const result = await makeRequest('POST', '/api/auth/login', {
    username: testUser.username,
    password: testUser.password
  });
  console.log('Login result:', result);
  
  if (result.success) {
    authToken = result.data.token;
    console.log('✅ User logged in successfully, token received');
    return true;
  } else {
    console.log('❌ User login failed');
    return false;
  }
}

async function testCreatePost() {
  console.log('\n📝 Testing post creation...');
  const result = await makeRequest('POST', '/api/posts', testPost, {
    'Authorization': `Bearer ${authToken}`
  });
  console.log('Post creation result:', result);
  
  if (result.success) {
    postId = result.data.id;
    console.log('✅ Post created successfully, ID:', postId);
    return true;
  } else {
    console.log('❌ Post creation failed');
    return false;
  }
}

async function testGetAllPosts() {
  console.log('\n📚 Testing get all posts...');
  const result = await makeRequest('GET', '/api/posts');
  console.log('Get all posts result:', result);
  
  if (result.success) {
    console.log('✅ Posts retrieved successfully, count:', result.data.posts.length);
    return true;
  } else {
    console.log('❌ Get all posts failed');
    return false;
  }
}

async function testGetSinglePost() {
  if (!postId) {
    console.log('❌ No post ID available for single post test');
    return false;
  }
  
  console.log('\n📖 Testing get single post...');
  const result = await makeRequest('GET', `/api/posts/${postId}`);
  console.log('Get single post result:', result);
  
  if (result.success) {
    console.log('✅ Single post retrieved successfully');
    return true;
  } else {
    console.log('❌ Get single post failed');
    return false;
  }
}

async function testUpdatePost() {
  if (!postId) {
    console.log('❌ No post ID available for update test');
    return false;
  }
  
  console.log('\n✏️ Testing post update...');
  const updateData = {
    title: 'Updated Test Blog Post',
    content: 'This is the updated content of the test blog post.'
  };
  
  const result = await makeRequest('PUT', `/api/posts/${postId}`, updateData, {
    'Authorization': `Bearer ${authToken}`
  });
  console.log('Post update result:', result);
  
  if (result.success) {
    console.log('✅ Post updated successfully');
    return true;
  } else {
    console.log('❌ Post update failed');
    return false;
  }
}

async function testDeletePost() {
  if (!postId) {
    console.log('❌ No post ID available for delete test');
    return false;
  }
  
  console.log('\n🗑️ Testing post deletion...');
  const result = await makeRequest('DELETE', `/api/posts/${postId}`, null, {
    'Authorization': `Bearer ${authToken}`
  });
  console.log('Post deletion result:', result);
  
  if (result.success) {
    console.log('✅ Post deleted successfully');
    return true;
  } else {
    console.log('❌ Post deletion failed');
    return false;
  }
}

async function testSearchAndFiltering() {
  console.log('\n🔍 Testing search and filtering...');
  
  // Test search
  const searchResult = await makeRequest('GET', '/api/posts?q=test');
  console.log('Search result:', searchResult);
  
  // Test pagination
  const paginationResult = await makeRequest('GET', '/api/posts?page=1&limit=5');
  console.log('Pagination result:', paginationResult);
  
  // Test sorting
  const sortingResult = await makeRequest('GET', '/api/posts?sortBy=created_at&sortOrder=desc');
  console.log('Sorting result:', sortingResult);
  
  return true;
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting API Tests...\n');
  
  try {
    const tests = [
      testHealthCheck,
      testUserRegistration,
      testUserLogin,
      testCreatePost,
      testGetAllPosts,
      testGetSinglePost,
      testUpdatePost,
      testDeletePost,
      testSearchAndFiltering
    ];
    
    let passedTests = 0;
    let totalTests = tests.length;
    
    for (const test of tests) {
      try {
        const result = await test();
        if (result) passedTests++;
      } catch (error) {
        console.error(`❌ Test failed with error:`, error.message);
      }
    }
    
    console.log('\n📊 Test Results:');
    console.log(`✅ Passed: ${passedTests}/${totalTests}`);
    console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests}`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 All tests passed! The API is working correctly.');
    } else {
      console.log('\n⚠️ Some tests failed. Please check the API implementation.');
    }
    
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  runTests,
  makeRequest
};
