// get metadata from dynamic

import { t } from "@lingui/core/macro";
import { initLingui, I18nProvider } from "src/lib/i18n";
import type { Metadata } from "next";

import "../../globals.css";

// 子页面可以复写这个函数实现不同页面不同的meta信息
export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const { i18n } = await initLingui(lang);

  return {
    title: t(i18n)`Home Page Title`,
    description: t(i18n)`Home Page Description`,
    icons: ["/assets/icon.svg"],
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { locale, messages } = await initLingui(lang);

  return (
    <html lang="en">
      <link href="/favicon.ico" rel="icon" sizes="any" />
      <body className="flex h-screen justify-center text-[17px]">
        <I18nProvider initialLocale={locale} initialMessages={messages}>
          <div className="w-full overflow-x-hidden">{children}</div>
        </I18nProvider>
      </body>
    </html>
  );
}
