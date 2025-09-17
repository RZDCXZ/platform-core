// get metadata from dynamic

import { getDictionary } from "src/dictionaries";
import { I18nProvider } from "src/lib/i18n";
import type { Metadata } from "next";

import "../../globals.css";

// 子页面可以复写这个函数实现不同页面不同的meta信息
export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const dict = await getDictionary(lang);

  return {
    title: dict["Home Page Title"],
    description: dict["Home Page Description"],
    icons: ["/assets/icon.svg"],
  };
}

export default async function RootLayout(props: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await props.params;
  const { children } = props;

  return (
    <html lang="en">
      <link href="/favicon.ico" rel="icon" sizes="any" />
      <body className="flex h-screen justify-center text-[17px]">
        <I18nProvider lang={lang}>
          <div className="w-full overflow-x-hidden">{children}</div>
        </I18nProvider>
      </body>
    </html>
  );
}
