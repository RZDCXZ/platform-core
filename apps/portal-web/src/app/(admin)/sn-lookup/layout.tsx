"use client";

import AdminLayout from "@/app/(admin)/(layout)";

import { SnLookupLeftbar } from "./sn-lookup-leftbar";
import { SnLookupProvider } from "./use-sn-lookup";

export const dynamic = "force-dynamic";

import type { JSX } from "react";

interface AppLayoutLayoutProps {
  children: JSX.Element;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <SnLookupProvider>
      <AdminLayout leftbar={<SnLookupLeftbar />}>{children}</AdminLayout>
    </SnLookupProvider>
  );
}
