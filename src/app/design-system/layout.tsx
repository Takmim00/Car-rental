import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Atelier Nocturne — Design System | Carola",
  description:
    "Interactive design tokens, typography, and accessible UI component library for Carola.",
};

export default function DesignSystemLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
