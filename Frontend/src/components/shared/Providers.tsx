"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useAuth } from "@/store/auth.store";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  const hydrate = useAuth((s) => s.hydrate);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const queryTree = (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  if (!googleClientId) {
    return queryTree;
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      {queryTree}
    </GoogleOAuthProvider>
  );
}
