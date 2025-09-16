import { initializeDemoUsers } from './auth';

// Initialize demo users when the app starts
export async function initializeDatabase() {
  try {
    await initializeDemoUsers();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}

// Auto-initialize when this module is imported
if (typeof window === 'undefined') {
  // Only run on server side
  initializeDatabase();
}