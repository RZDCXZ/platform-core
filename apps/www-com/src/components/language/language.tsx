import { Menu } from "@headlessui/react";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { Global as GlobalIcon } from "../icons";

import type { JSX } from "react";

interface LanguageProps {
  whiteIcon?: boolean;
  className?: string;
  footer?: boolean;
}

export function Language({
  whiteIcon = true,
  className,
  footer = false,
}: LanguageProps): JSX.Element {
  const lang = useLang();
  const clsN = `relative w-[108px] h-8 shrink-0 ${className}`;

  return (
    <div className={clsN}>
      <Menu>
        <Menu.Button className="flex size-full items-center justify-center space-x-1 rounded-full border border-[#D9D9D9]">
          <GlobalIcon
            className={`${whiteIcon ? "text-white" : "text-[#2D2B31]"} white size-[24px]`}
          />
          <span className={whiteIcon ? "text-white" : "text-black"}>
            {lang === LANGUAGES.ZH ? "简体中文" : "English"}
          </span>
        </Menu.Button>
        <Menu.Items
          className={`absolute right-0 z-50 h-24 w-[146px] rounded-[12px] bg-white p-2 text-sm leading-5 text-[#2D2B31] shadow-[0_10px_20px_0_rgba(0,0,0,0.2)] ${
            footer ? "-mt-[136px]" : "mt-2"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- disable rule for next line */}
          <a
            className="flex h-10 w-full items-center justify-center rounded-[12px] hover:bg-[#EFEFEF] hover:text-black"
            href="/en"
          >
            English
          </a>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- disable rule for next line */}
          <a
            className="flex h-10 w-full items-center justify-center rounded-[12px] hover:bg-[#EFEFEF] hover:text-black"
            href="/zh"
          >
            简体中文
          </a>
        </Menu.Items>
      </Menu>
    </div>
  );
}
