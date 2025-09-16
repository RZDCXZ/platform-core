/* eslint-disable @next/next/next-script-for-ga -- 这里是为了嵌入 google 追踪等代码 */
import { t } from "@lingui/macro";
import { mergeObject } from "@repo/ts-utils/object";
import Script from "next/script";
import { Footer, FooterMobile } from "src/components/footer";
import { ShopShopDialog } from "src/components/shop-dialog";
import {
  ShopDialogProvider,
  SubscribeStoreProvider,
  WindowSizeProvider,
} from "src/contexts";
import { I18nProvider, LANGUAGES, switchLang } from "src/lib/i18n";

import { getShopQrCodeUrl } from "./action";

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
  switchLang(lang);

  return {
    title: t`Haivivi 跃然创新 - 官方网站`,
    description: t`Haivivi 跃然创新 - 官方网站`,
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

  // 获取当前语言和其他语言的shop数据
  const shopPrimary = await getShopQrCodeUrl(lang);
  const shopSecondary = await getShopQrCodeUrl(
    lang === LANGUAGES.ZH ? LANGUAGES.EN : LANGUAGES.ZH);

  // 默认数据
  const shopDefault = {
    tmallQr: "/assets/qr-image/tmall-qr.svg",
    tikTokQr: "/assets/qr-image/tiktok-qr.png",
    officialQr: "/assets/qr-image/haivivi-qr.svg",
    tmallUrl: "https://haivivi.tmall.com",
    tikTokCommand:
      "3-:/l 12/09 m@d.aA 【{0}】\n有很多很赞的宝贝，快来看看吧！\n︽︽WTae28F9FO8︽︽长按鍑淛此条消息，da👐ÞÒúýĭń搜索",
    officialUrl:
      "https://shop142032483.youzan.com/v2/showcase/homepage?kdt_id=141840315&scan=3&from=kdt&shopAutoEnter=1",
  };

  // 合并数据：当前语言 > 其他语言 > 默认数据
  const mergeShop = mergeObject(shopDefault, shopSecondary, shopPrimary);

  // pc二维码列表
  const qrList = [mergeShop.tmallQr, mergeShop.tikTokQr, mergeShop.officialQr];

  // 移动端链接列表
  const linkList = [
    mergeShop.tmallUrl,
    mergeShop.tikTokCommand,
    mergeShop.officialUrl,
  ];

  // 移动端标签图片列表
  const labelImgList = [
    "/assets/shop-labels/tmall.png",
    "/assets/shop-labels/tiktok.png",
    "/assets/shop-labels/haivivi.png",
  ];

  return (
    <html lang={lang}>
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
          <I18nProvider lang={lang}>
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
