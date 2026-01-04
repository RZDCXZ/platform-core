/* eslint-disable @next/next/next-script-for-ga -- 这里的 Script 标签是为了加载 google 的追踪器 */
import { t } from "@lingui/macro";
import Script from "next/script";
import { Footer, FooterMobile } from "src/components/footer";
import { SubscribeStoreProvider, WindowSizeProvider } from "src/contexts";
import { initLingui, I18nProvider } from "src/lib/i18n";

import type { Metadata, Viewport } from "next";

import "animate.css";
import "../../globals.css";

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
  const { children } = props;
  const { lang } = await props.params;
  const { locale, messages } = await initLingui(lang);

  return (
    <html lang={locale}>
      <link href="/favicon.ico" rel="icon" sizes="any" />
      <link rel="canonical" href="https://shops.haivivi.com" />
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `const APP_ID = "jz3z2v2h";
              window.intercomSettings = {
                api_base: "https://api-iam.intercom.io",
                app_id: APP_ID,
              };`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var w=window;var ic=w.Intercom;if(typeof ic===\"function\"){ic('reattach_activator');ic('update',w.intercomSettings);}else{var d=document;var i=function(){i.c(arguments);};i.q=[];i.c=function(args){i.q.push(args);};w.Intercom=i;var l=function(){var s=d.createElement('script');s.type='text/javascript';s.async=true;s.src='https://widget.intercom.io/widget/' + APP_ID;var x=d.getElementsByTagName('script')[0];x.parentNode.insertBefore(s,x);};if(document.readyState==='complete'){l();}else if(w.attachEvent){w.attachEvent('onload',l);}else{w.addEventListener('load',l,false);}}})();",
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})
              (window,document,'script','dataLayer','GTM-NBPW324W');`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: "Haivivi BubblePal: The AI Toy | Official US Shop",
              image:
                "https://cdn.shopify.com/s/files/1/0717/2197/5975/files/banner.png?v=1761306288",
              description:
                "Meet BubblePal, AI companion toy that brings your child's favorite toy to life! Powered by Gemini & ChatGPT for safe, interactive learning.",
              brand: {
                "@type": "Brand",
                name: "Haivivi",
              },
              url: "https://www.haivivi.com",
              offers: {
                "@type": "Offer",
                url: "https://shops.haivivi.com",
                priceCurrency: "USD",
                availability: "https://schema.org/InStock",
                seller: {
                  "@type": "Organization",
                  name: "Haivivi Store",
                },
              },
            }),
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white">
        <WindowSizeProvider>
          <I18nProvider initialLocale={locale} initialMessages={messages}>
            <SubscribeStoreProvider>{children}</SubscribeStoreProvider>
            <Footer />
            <FooterMobile />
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
            gtag('config', 'G-ESDH6QP1R5');
          `}
        </Script>
      </body>
    </html>
  );
}
