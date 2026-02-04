'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function TestSupabasePage() {
  const [status, setStatus] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testConnection = async () => {
      setLoading(true);
      const supabase = createClient();
      
      const results: any = {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL,
        keyPresent: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        keyLength: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.length || 0,
      };

      try {
        // Test 1: Get session
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        results.sessionTest = { 
          success: !sessionError, 
          error: sessionError?.message 
        };

        // Test 2: Try to sign up with test account
        const testEmail = `test-${Date.now()}@example.com`;
        const { data: signupData, error: signupError } = await supabase.auth.signUp({
          email: testEmail,
          password: 'test123456',
        });
        
        results.signupTest = {
          success: !signupError,
          error: signupError?.message,
          email: testEmail,
          data: signupData
        };

      } catch (err: any) {
        results.exception = {
          message: err.message,
          name: err.name,
          stack: err.stack
        };
      }

      setStatus(results);
      setLoading(false);
    };

    testConnection();
  }, []);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Supabase Connection Test</h1>
        
        {loading ? (
          <div className="glass-card p-8 text-center">
            <div className="spinner mx-auto mb-4"></div>
            <p>Testing connection...</p>
          </div>
        ) : (
          <div className="glass-card p-8">
            <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto text-sm">
              {JSON.stringify(status, null, 2)}
            </pre>

            {status.signupTest?.success ? (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800 font-semibold">✅ Connection Successful!</p>
                <p className="text-green-600 text-sm mt-1">
                  Supabase is working correctly. You can now register and login.
                </p>
              </div>
            ) : (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 font-semibold">❌ Connection Failed</p>
                <p className="text-red-600 text-sm mt-1">
                  Error: {status.signupTest?.error || status.exception?.message}
                </p>
                <div className="mt-4 text-sm text-red-700">
                  <p className="font-semibold">Steps to fix:</p>
                  <ol className="list-decimal ml-5 mt-2 space-y-1">
                    <li>Go to Supabase Dashboard → Authentication → URL Configuration</li>
                    <li>Set Site URL to: http://localhost:3000</li>
                    <li>Add Redirect URL: http://localhost:3000/**</li>
                    <li>Save and wait 30 seconds</li>
                    <li>Refresh this page</li>
                  </ol>
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-4">
              <a href="/register" className="btn-primary">
                Go to Register
              </a>
              <button 
                onClick={() => window.location.reload()} 
                className="btn-secondary"
              >
                Test Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
