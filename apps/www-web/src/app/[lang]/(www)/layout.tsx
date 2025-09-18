/* eslint-disable @next/next/next-script-for-ga -- 这里是为了嵌入 google 追踪等代码 */
import { t } from "@lingui/macro";
import Script from "next/script";
import { Footer, FooterMobile } from "src/components/footer";
import { ShopShopDialog } from "src/components/shop-dialog";
import {
  ShopDialogProvider,
  SubscribeStoreProvider,
  WindowSizeProvider,
} from "src/contexts";

import { getShop, labelImgList } from "src/features/shop";
import { initLingui, I18nProvider } from "src/lib/i18n";

import type { Metadata, Viewport } from "next";

import "animate.css";
import "../../globals.css";
import "@fontsource/noto-sans-sc/400.css";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/700.css";

// get metadata from dynamic
// 子页面可以复写这个函数实现不同页面不同的meta信息
export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const { i18n } = await initLingui(lang);

  return {
    title: t(i18n)`Haivivi 跃然创新 - 官方网站`,
    description: t(i18n)`Haivivi 跃然创新 - 官方网站`,
    icons: ["/assets/icon.svg"],
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 1.0,
  userScalable: false,
};

export default async function RootLayout(props: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await props.params;
  const { children } = props;

  const { locale, messages } = await initLingui(lang);

  const shopData = await getShop(locale);

  // pc二维码列表
  const qrList = [
    shopData?.tmallQr,
    shopData?.tikTokQr,
    shopData?.officialQr,
  ].filter((item): item is string => Boolean(item));

  // 移动端链接列表
  const linkList = [
    shopData?.tmallUrl,
    shopData?.tikTokCommand,
    shopData?.officialUrl,
  ].filter((item): item is string => Boolean(item));

  return (
    <html lang={locale}>
      <link href="/favicon.ico" rel="icon" sizes="any" />
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})
              (window,document,'script','dataLayer','GTM-NBPW324W');`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white">
        <WindowSizeProvider>
          <I18nProvider
            initialLocale={locale}
            initialMessages={messages}
          >
            <SubscribeStoreProvider>
              <ShopDialogProvider>
                {children}
                <ShopShopDialog
                  labelImgList={labelImgList}
                  linkList={linkList}
                  qrImgList={qrList}
                />
                <Footer />
                <FooterMobile />
              </ShopDialogProvider>
            </SubscribeStoreProvider>
          </I18nProvider>
        </WindowSizeProvider>
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-ESDH6QP1R5"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-SG5LF3XHKE');
          `}
        </Script>
      </body>
    </html>
  );
}
