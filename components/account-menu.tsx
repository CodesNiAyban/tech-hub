"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function AccountMenu() {
  const { isLoaded, isSignedIn } = useAuth();
  const [mounted, setMounted] = useState(false);

  // Clerk can finish loading before React hydrates the server's spinner.
  useEffect(() => setMounted(true), []);

  if (!mounted || !isLoaded) {
    return <Loader2 aria-label="Loading account" className="h-5 w-5 animate-spin text-muted-foreground" />;
  }
  if (isSignedIn) return <UserButton />;
  return (
    <Button size="sm" variant="outline" asChild>
      <Link href="/sign-in">Sign in</Link>
    </Button>
  );
}
