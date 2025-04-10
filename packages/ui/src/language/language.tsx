import { Menu } from "@headlessui/react";

import { Global as GlobalIcon } from "../components/icons";

interface LanguageProps {
  lang?: string;
  whiteIcon?: boolean;
  className?: string;
  footer?: boolean;
}

export function Language({
  lang,
  whiteIcon = true,
  className,
  footer = false,
}: LanguageProps): JSX.Element {
  const clsN = `ui-relative ui-w-[108px] ui-h-8 ui-flex-shrink-0 ${className}`;

  return (
    <div className={clsN}>
      <Menu>
        <Menu.Button className="ui-w-full ui-h-full ui-rounded-full ui-border ui-border-[#D9D9D9] ui-flex ui-justify-center ui-items-center ui-space-x-1">
          <GlobalIcon
            className={`${whiteIcon ? "ui-text-white" : "ui-text-[#2D2B31]"} ui-white ui-w-[24px] ui-h-[24px]`}
          />
          <span className={whiteIcon ? "ui-text-white" : "ui-text-black"}>
            {lang === "zh" ? "简体中文" : "English"}
          </span>
        </Menu.Button>
        <Menu.Items
          className={`ui-w-[146px] ui-h-24 ui-rounded-[12px] ui-bg-white ui-absolute ui-z-[50] ui-right-0 ui-p-2 ui-text-[#2D2B31] ui-text-sm ui-leading-5 ui-shadow-[0_10px_20px_0_rgba(0,0,0,0.2)] ${
            footer ? "-ui-mt-[136px]" : "ui-mt-2"
          }`}
        >
          <a
            className="ui-w-full ui-h-10 ui-rounded-[12px] ui-flex ui-justify-center ui-items-center hover:ui-bg-[#EFEFEF] hover:ui-text-black"
            href="/en"
          >
            English
          </a>
          <a
            className="ui-w-full ui-h-10 ui-rounded-[12px] ui-flex ui-justify-center ui-items-center hover:ui-bg-[#EFEFEF] hover:ui-text-black"
            href="/zh"
          >
            简体中文
          </a>
        </Menu.Items>
      </Menu>
    </div>
  );
}
