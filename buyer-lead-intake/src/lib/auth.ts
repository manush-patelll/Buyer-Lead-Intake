import { db } from './db';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';

// Demo users for the application
const DEMO_USERS = [
  { id: 'user1', email: 'alice@demo.com', name: 'Alice Johnson', role: 'user' as const },
  { id: 'user2', email: 'bob@demo.com', name: 'Bob Smith', role: 'user' as const },
  { id: 'admin1', email: 'admin@demo.com', name: 'Admin User', role: 'admin' as const },
];

export type User = {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
};

// Initialize demo users in database
export async function initializeDemoUsers() {
  try {
    for (const user of DEMO_USERS) {
      const existingUser = await db.select().from(users).where(eq(users.id, user.id)).get();
      if (!existingUser) {
        await db.insert(users).values(user);
      }
    }
  } catch (error) {
    console.error('Error initializing demo users:', error);
  }
}

// Get user by ID
export async function getUserById(id: string): Promise<User | null> {
  try {
    const user = await db.select().from(users).where(eq(users.id, id)).get();
    return user ? {
      id: user.id,
      email: user.email,
      name: user.name || '',
      role: user.role as 'user' | 'admin',
    } : null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}

// Demo login - returns user info for selected demo account
export function loginWithDemo(email: string): User | null {
  const demoUser = DEMO_USERS.find(user => user.email === email);
  return demoUser || null;
}

// Get demo users list for login selection
export function getDemoUsers(): Pick<User, 'email' | 'name' | 'role'>[] {
  return DEMO_USERS.map(({ email, name, role }) => ({ email, name, role }));
}