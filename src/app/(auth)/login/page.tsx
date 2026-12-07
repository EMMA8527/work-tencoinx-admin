"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Mail, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { BrandLogo } from "@/components/brand/logo";
import { requestSignInLinkAction } from "@/lib/actions/auth";

export default function LoginPage() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(params.get("error"));
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await requestSignInLinkAction(email);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSentMessage(result.data.message);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,164,92,0.12),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(56,120,255,0.08),transparent_30%)]" />
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <Card className="relative w-full max-w-md animate-fade-in border-gold/20">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto">
            <BrandLogo size={72} priority className="mx-auto" />
          </div>
          <div>
            <CardTitle className="text-2xl tracking-[0.12em] text-gold">TENCOINX</CardTitle>
            <CardDescription className="mt-2">Administrator sign-in</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {sentMessage ? (
            <div className="space-y-4 text-center">
              <MailCheck className="mx-auto h-10 w-10 text-gold" />
              <p className="text-sm text-muted-foreground">{sentMessage}</p>
              <p className="text-xs text-muted-foreground">The link expires in 15 minutes and works once.</p>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setSentMessage(null);
                  setEmail("");
                }}
              >
                Use a different email
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {error ? (
                <div className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-[hsl(var(--danger-fg))]">
                  {error}
                </div>
              ) : null}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {loading ? "Sending link..." : "Email me a sign-in link"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Administrator accounts are created by invitation only.
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
