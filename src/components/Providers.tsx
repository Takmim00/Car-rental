"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import AuthProvider from "@/providers/AuthProvider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#161922",
              color: "#F5F6F8",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "999px",
              padding: "12px 20px",
              fontSize: "13px",
            },
            success: {
              iconTheme: { primary: "#D4AF6A", secondary: "#08090C" },
            },
          }}
        />
      </AuthProvider>
    </MotionConfig>
  );
}
