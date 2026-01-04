"use client";

import { Disclosure, Transition } from "@headlessui/react";
import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";

import { t } from "@lingui/core/macro";
import { LANGUAGES, useLang } from "src/lib/i18n";
import type { CSSProperties } from "react";
import type { FaqItem, FaqSection } from "src/features/support";

interface ComponentProps {
  supportContent?: FaqSection[];
}

function FaqContainer({
  title,
  faqs,
  style,
}: {
  title: string;
  faqs: FaqItem[];
  style: CSSProperties;
}) {
  const lang = useLang();
  return (
    <Disclosure
      as="div"
      className="animate__animated animate__fadeInUp flex w-full flex-col items-start justify-start border-b border-dashed border-[#C2C2C2]"
      style={style}
    >
      {({ open }) => (
        <>
          <Disclosure.Button
            as="div"
            className="flex w-full flex-col items-start justify-center"
          >
            <div className="h-8" />
            <div className="flex w-full items-center justify-between">
              <div className="min-w-0 flex-1 cursor-pointer break-words text-[1em] font-medium leading-[1.2em]">
                {title}
              </div>
              {open ? (
                <MinusIcon className="size-6 cursor-pointer text-black" />
              ) : (
                <PlusIcon className="size-6 cursor-pointer text-black" />
              )}
            </div>
            <div className="h-8" />
          </Disclosure.Button>
          <Transition
            enter="transition duration-100 ease-out"
            enterFrom="transform scale-y-0 opacity-0"
            enterTo="transform scale-y-100 opacity-100"
            leave="transition duration-75 ease-out"
            leaveFrom="transform scale-y-100 opacity-100"
            leaveTo="transform scale-y-0 opacity-0"
          >
            <Disclosure.Panel as="div">
              {faqs.map((faq, index) => (
                <div key={`${index + 1}`}>
                  <div className="flex items-center justify-start text-[16px] font-medium leading-[24px] text-[#2CADE4]">
                    <div className="size-2 rounded-full bg-[#2CADE4]" />
                    <div className="w-2" />
                    <div className="flex-1 break-words">{faq.question}</div>
                  </div>
                  <div className="h-2" />
                  <div>
                    <pre
                      className={`${lang === LANGUAGES.EN ? "font-poppins" : "font-sans"} w-full whitespace-pre-wrap break-words text-base font-normal leading-6`}
                    >
                      {faq.answer}
                    </pre>
                    <div className="h-8" />
                  </div>
                </div>
              ))}
              <div className="h-2" />
            </Disclosure.Panel>
          </Transition>
        </>
      )}
    </Disclosure>
  );
}

export function SupportContentWithDesktop({ supportContent }: ComponentProps) {
  return (
    <div className="flex w-full items-center justify-center bg-white text-black">
      <div className="flex w-[32em] flex-col items-center justify-center">
        <div className="h-[2.6em]" />
        <div
          className="animate__animated animate__fadeInUp w-full text-start text-[1em] font-bold leading-[1.3em]"
          style={{ animationDelay: "1s" }}
        >
          {t`Support faqs`}
        </div>
        <div className="h-2" />
        {supportContent?.map((faqs, index) => (
          <FaqContainer
            faqs={faqs.items!}
            key={faqs.title}
            style={{ animationDelay: `${1000 + (index + 1) * 500}ms` }}
            title={faqs.title!}
          />
        ))}
        <div className="h-[5em]" />
      </div>
    </div>
  );
}
