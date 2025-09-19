import { t } from "@lingui/macro";
import Image from "next/image";
import Link from "next/link";
import { settings } from "src/config";
import { initLingui } from "src/lib/i18n";

import type { Metadata } from "next";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const { i18n } = await initLingui(lang);
  return {
    title: t(i18n)`客服微信 - Haivivi 跃然创新`,
    description: t(i18n)`客服微信 - Haivivi 跃然创新`,
  };
}

export default async function Page(props: ComponentProps) {
  const _params = await props.params;

  return (
    <div className="h-viewport customMobile:bg-[length:430px_1200px] relative w-screen overflow-x-auto overflow-y-hidden bg-[url('/assets/customer-service-wechat/bg.png')] bg-[length:100vw_279.07vw] bg-center bg-no-repeat">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          html, body {
            overscroll-behavior: none;
            -webkit-text-size-adjust: 100% !important;
            text-size-adjust: 100% !important;
            -moz-text-size-adjust: 100% !important;
            height: var(--viewport-height);
            background-image: linear-gradient(to bottom, #2FAAD6 50%, #F8FCFF 50%);
            background-size: 100%;
            background-position: center;
            background-repeat: no-repeat;
          }
          .h-viewport {
            height: var(--viewport-height);
          }
        `,
        }}
      />
      <div className="bottom-54 w-45 h-45 before:w-52.5 before:h-52.5 absolute left-1/2 z-10 -translate-x-1/2 transform before:pointer-events-none before:absolute before:left-1/2 before:top-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:bg-white/20 after:pointer-events-none after:absolute after:left-1/2 after:top-1/2 after:h-60 after:w-60 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:bg-white/20">
        <Link
          href={settings.wechat}
          target="_blank"
          rel="noopener noreferrer"
          className="block h-full w-full overflow-hidden rounded-full transition-transform duration-200"
        >
          <Image
            src="/assets/customer-service-wechat/btn.png"
            alt="Contact Customer Service"
            fill
            className="h-full w-full"
          />
        </Link>
      </div>

      <div className="bottom-22.5 h-18 w-59.5 absolute left-1/2 z-10 -translate-x-1/2 transform">
        <Image
          src="/assets/customer-service-wechat/txt.png"
          alt="HAIVIVI Exclusive Partner"
          fill
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
