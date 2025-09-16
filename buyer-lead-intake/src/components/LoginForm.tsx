'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';

export function LoginForm() {
  const { login, demoUsers } = useAuth();
  const [selectedEmail, setSelectedEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmail) {
      setError('Please select a demo account');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const success = await login(selectedEmail);
      if (!success) {
        setError('Login failed. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome to Buyer Lead Intake</CardTitle>
          <CardDescription>
            Select a demo account to continue. This is a demo application with pre-configured users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="demo-user" className="text-sm font-medium">
                Demo Account
              </label>
              <Select
                id="demo-user"
                value={selectedEmail}
                onChange={(e) => setSelectedEmail(e.target.value)}
                required
                aria-describedby={error ? 'login-error' : undefined}
              >
                <option value="">Select a demo account...</option>
                {demoUsers.map((user) => (
                  <option key={user.email} value={user.email}>
                    {user.name} ({user.email}) - {user.role}
                  </option>
                ))}
              </Select>
            </div>

            {error && (
              <div id="login-error" className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || !selectedEmail}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-xs text-gray-500 space-y-2">
            <p><strong>Demo Accounts:</strong></p>
            <ul className="space-y-1">
              <li>• Alice Johnson - Regular user who can create and manage her own leads</li>
              <li>• Bob Smith - Regular user who can create and manage his own leads</li>
              <li>• Admin User - Administrator who can view and edit all leads</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}