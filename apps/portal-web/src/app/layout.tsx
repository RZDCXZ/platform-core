import "@/assets/css/main.css";
import "@repo/ui/styles.css";

import { type Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";

import { ThemeProvider } from "@/components/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AccessControl } from "@/contexts/access-control";
import { AuthContextProvider } from "@/contexts/auth";
import { GlobalContextProvider } from "@/contexts/global";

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 模板遗留问题，暂时忽略
export default function RootLayout({ children }: { children: any }) {
  const primary = "oklch(var(--p))";
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.gstatic.com" rel="preconnect" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
      </head>
      <body>
        <NextTopLoader color={primary} height={1} showSpinner={false} />
        {/* <Theme> */}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <GlobalContextProvider>
            <AuthContextProvider>
              <AccessControl>
                <TooltipProvider>{children}</TooltipProvider>
              </AccessControl>
            </AuthContextProvider>
            <Toaster className="toaster-container" richColors />
          </GlobalContextProvider>
        </ThemeProvider>
        {/* </Theme> */}
      </body>
    </html>
  );
}
