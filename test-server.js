/**
 * Quick server test to verify routes are loaded
 */
import express from 'express';

const app = express();

console.log('🧪 Testing route loading...\n');

// Test loading quota routes
try {
  const quotaRoutes = await import('./dist/infrastructure/http/routes/quotaRoutes.js');
  console.log('✅ Quota routes imported:', quotaRoutes);
  console.log('   Default export:', quotaRoutes.default);
  console.log('   Route stack:', quotaRoutes.default?.stack);
  
  app.use('/api', quotaRoutes.default);
  console.log('✅ Quota routes mounted at /api\n');
} catch (error) {
  console.error('❌ Failed to load quota routes:', error);
}

// Test loading conversation routes
try {
  const { createConversationRoutes } = await import('./dist/infrastructure/http/routes/conversationRoutes.js');
  console.log('✅ Conversation routes imported');
  
  const router = createConversationRoutes();
  app.use('/api/conversations', router);
  console.log('✅ Conversation routes mounted at /api/conversations\n');
} catch (error) {
  console.error('❌ Failed to load conversation routes:', error);
}

// Print all registered routes
console.log('📋 Registered routes:');
app._router.stack.forEach((middleware) => {
  if (middleware.route) {
    console.log(`   ${Object.keys(middleware.route.methods)} ${middleware.route.path}`);
  } else if (middleware.name === 'router') {
    middleware.handle.stack.forEach((handler) => {
      if (handler.route) {
        const path = middleware.regexp.source.replace('\\/?', '').replace(/\\/g, '');
        console.log(`   ${Object.keys(handler.route.methods)} ${path}${handler.route.path}`);
      }
    });
  }
});

console.log('\n✅ Test complete');
process.exit(0);
