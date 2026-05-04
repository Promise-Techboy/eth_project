/**
 * Test Tasks API
 * Simple test to verify tasks endpoints work
 */

const API_BASE_URL = 'http://localhost:3000/api';

// Test health check
async function testHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    console.log('✅ Health check:', data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error);
    return false;
  }
}

// Test tasks endpoint (will fail without auth, but should return 401)
async function testTasksEndpoint() {
  try {
    const response = await fetch(`${API_BASE_URL}/tasks`);
    const data = await response.json();
    console.log('Tasks endpoint response:', response.status, data);
    return response.status === 401; // Should be unauthorized without token
  } catch (error) {
    console.error('❌ Tasks endpoint test failed:', error);
    return false;
  }
}

// Run tests
async function runTests() {
  console.log('🧪 Testing Tasks API...\n');

  const healthOk = await testHealth();
  const tasksOk = await testTasksEndpoint();

  console.log('\n📊 Test Results:');
  console.log(`Health: ${healthOk ? '✅' : '❌'}`);
  console.log(`Tasks Auth: ${tasksOk ? '✅' : '❌'}`);

  if (healthOk && tasksOk) {
    console.log('\n🎉 All tests passed! Tasks system is ready.');
  } else {
    console.log('\n⚠️ Some tests failed. Check server logs.');
  }
}

runTests();