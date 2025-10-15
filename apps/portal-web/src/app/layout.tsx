import "./globals.css";

import { type Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";

import { ThemeProvider } from "@/components/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AccessControl } from "@/contexts/access-control";
import { AuthContextProvider } from "@/contexts/auth";
import { refreshSession, SessionWithToken } from "@/features/auth";
import { getAuthCookie } from "@/lib/cookie/auth";

export const metadata: Metadata = {
  title: {
    template: "%s - Haivivi Portal ",
    default: "",
  },
  description: "It's haivivi portal website",
  icons: {
    icon: [
      {
        url: "/favicon-light.svg",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-dark.svg",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
};

export default async function RootLayout({ children }: Readonly<{
  children: React.ReactNode;
}>) {
  const primary = "oklch(var(--p))";
    const authCookie = await getAuthCookie();
    let session: SessionWithToken | null = null;
    if (authCookie) {
      try {
        session = await refreshSession(authCookie.sessionKey);
      } catch (error) {
        console.error("Failed to refresh session:", error);
      }
    }
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.gstatic.com" rel="preconnect" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
      </head>
      <body>
        <NextTopLoader color={primary} height={1} showSpinner={false} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthContextProvider session={session}>
            <AccessControl>
              <TooltipProvider>{children}</TooltipProvider>
            </AccessControl>
          </AuthContextProvider>
          <Toaster className="toaster-container" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
