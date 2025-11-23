import "./globals.css";

import { type Metadata } from "next";
import { Fira_Code } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";

import { ConfirmDialogProvider } from "@/components/dialog";
import { ThemeProvider } from "@/components/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthContextProvider } from "@/contexts/auth";

// 配置 Fira Code 等宽字体
const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const primary = "oklch(var(--p))";
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.gstatic.com" rel="preconnect" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
      </head>
      <body className={firaCode.variable}>
        <NextTopLoader color={primary} height={1} showSpinner={false} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthContextProvider>
            <TooltipProvider>
              <ConfirmDialogProvider>
                {children}
              </ConfirmDialogProvider>
            </TooltipProvider>
          </AuthContextProvider>
          <Toaster className="toaster-container" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
