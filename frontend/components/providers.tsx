"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";

import { useAuth } from "@/lib/auth-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const bootstrap = useAuth((s) => s.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <>
      {children}
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          classNames: {
            toast:
              "glass-strong !rounded-xl !border-white/10 !text-foreground !backdrop-blur-2xl !bg-white/[0.06]",
          },
        }}
      />
    </>
  );
}
