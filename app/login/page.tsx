"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { createClient } from "@/lib/supabase/client";
// Suspense is used because useSearchParams() requires a Suspense boundary.
// useSearchParams is used to read query parameters from the URL.
export default function LoginPage() {
  return (
     // The LoginForm component is wrapped inside Suspense because
    // it uses the useSearchParams() hook.
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

// useSearchParams:
// Allows us to read query parameters from the current URL.
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    //Prevent the browser's default form submission behavior.
    //  Normally submitting a form causes the browser to reload the page.
    // | We don't want that.
    e.preventDefault();
    setLoading(true);
    //  createClient() creates the Supabase client.
  
    // | We use this client to communicate with Supabase Authentication.

    const supabase = createClient();
    // Supabase's signInWithPassword() method authenticates the user.
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    // For toast message to displaty and redirect 
    toast.success("Welcome back!");
    // we redirect to /books. if we get any specific or not 
    const redirectTo = searchParams.get("redirectedFrom") || "/books";
    router.push(redirectTo);
    router.refresh();
  }

  return (
    // the main form and its css 
    <main className="min-h-screen flex items-center justify-center px-4 bg-paper">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-600/10 text-brand-600 dark:text-brand-500">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <h1 className="text-display">Welcome back</h1>
          <p className="text-caption mt-1.5">
            Log in to pick up where you left off.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="text-label block mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-label block mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-input"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-2.5">
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="text-caption text-center mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-brand-600 dark:text-brand-500 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
