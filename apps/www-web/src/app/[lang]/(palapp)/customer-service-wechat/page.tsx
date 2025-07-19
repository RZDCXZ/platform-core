import Image from "next/image";
import Link from "next/link";
import { settings } from "src/config";
import { switchLang } from "src/lib/i18n";

import styles from "./page.module.css";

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
  switchLang(lang);
  return {
    title: "客服微信 - Haivivi 跃然创新",
    description: "客服微信 - Haivivi 跃然创新",
  };
}

export default async function Page(props: ComponentProps) {
  const _params = await props.params;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-white">
      <div className="relative h-full w-full">
        <Image
          src="/assets/customer-service-wechat/bg.png"
          alt="Customer Service WeChat Background"
          width={750}
          height={1450}
          className={`${styles.backgroundImage} absolute left-1/2 top-0 -translate-x-1/2 transform`}
          priority
        />

        <div
          className={`${styles.wechatButtonContainer} absolute left-1/2 z-10 -translate-x-1/2 transform`}
        >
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
      </div>
    </div>
  );
}
