import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrandLogo } from "@/components/brand/logo";
import { callApi } from "@/lib/api/action";
import { completeSignInAction } from "@/lib/actions/auth";

export default async function MagicLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = await callApi<{ name: string; email: string; status: string }>("/auth/magic-link/verify", {
    method: "POST",
    body: { token },
  });

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,164,92,0.12),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(56,120,255,0.08),transparent_30%)]" />
      <Card className="relative w-full max-w-md animate-fade-in border-gold/20">
        <CardHeader className="space-y-4 text-center">
          <BrandLogo size={64} priority className="mx-auto" />
          <div>
            <CardTitle className="text-xl">
              {result.ok
                ? result.data.status === "INVITED"
                  ? `Welcome, ${result.data.name}`
                  : `Welcome back, ${result.data.name}`
                : "Sign-in link unavailable"}
            </CardTitle>
            <CardDescription className="mt-2">{result.ok ? result.data.email : result.error}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {result.ok ? (
            <form action={completeSignInAction.bind(null, token)}>
              <Button type="submit" className="w-full">
                <ShieldCheck className="h-4 w-4" />
                {result.data.status === "INVITED" ? "Accept invite and continue" : "Continue to dashboard"}
              </Button>
            </form>
          ) : (
            <Button asChild variant="secondary" className="w-full">
              <Link href="/login">
                <ShieldAlert className="h-4 w-4" />
                Back to sign in
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
