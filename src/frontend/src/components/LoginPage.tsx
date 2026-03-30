import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

const ALLOWED_EMAIL = "peramharkrishna7077@gmail.com";

interface LoginPageProps {
  onLogin: () => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === ALLOWED_EMAIL) {
      setError("");
      onLogin();
    } else {
      setError("Access Denied");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="bg-card border border-border rounded-2xl shadow-md p-8 flex flex-col items-center gap-6">
          {/* Logo */}
          <img
            src="/assets/generated/nehitha-logo-transparent.dim_300x300.png"
            alt="Nehitha Supporting Services"
            className="w-16 h-16 object-contain"
          />

          {/* Title */}
          <div className="text-center">
            <h1
              className="text-xl font-bold text-primary leading-tight"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Nehitha Supporting Services
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Sign in to continue
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                autoComplete="email"
                required
              />
            </div>

            {error && (
              <p className="text-red-600 font-semibold text-center text-sm">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full mt-1">
              Sign In
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
