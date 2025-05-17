/* eslint-disable @typescript-eslint/no-unnecessary-condition -- 历史遗留问题 */
/* eslint-disable @typescript-eslint/no-non-null-assertion -- 历史遗留问题 */
"use client";

import { Disclosure, Transition } from "@headlessui/react";
import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import { ChevronDownIcon } from "@heroicons/react/24/solid";

import type { CSSProperties } from "react";
import type { FaqItem, FaqSection } from "src/features/pms";

interface ComponentProps {
  lang: string;
  dict: any;
  supportData: FaqSection[];
}

function FaqContainer({
  lang,
  title,
  faqs,
  style,
}: {
  lang: string;
  title: string;
  faqs: FaqItem[];
  style: CSSProperties;
}) {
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
              <div className="cursor-pointer text-[1em] font-medium leading-[1.2em]">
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
                    <div>{faq.question}</div>
                  </div>
                  <div className="h-2" />
                  <div>
                    <pre
                      className={`${lang === "en" ? "font-poppins" : "font-sans"} w-full text-wrap text-base font-normal leading-6`}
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

function FaqContainerWithMobile({
  lang,
  title,
  faqs,
  style,
}: {
  lang: string;
  title: string;
  faqs: FaqItem[];
  style: CSSProperties;
}) {
  return (
    <Disclosure
      as="div"
      className="animate__animated animate__fadeInUp mt-2 w-full rounded-[1em] bg-[#F9F9F9] p-6"
      style={style}
    >
      {({ open }) => (
        <>
          <Disclosure.Button className="group flex w-full items-center justify-between">
            <span className="w-4/5 text-left text-[0.9em] font-bold leading-[1.3em]">
              {title}
            </span>
            <ChevronDownIcon className={`size-5 ${open && "rotate-180"}`} />
          </Disclosure.Button>
          <Transition
            enter="transition duration-100 ease-out"
            enterFrom="transform scale-y-0 opacity-0"
            enterTo="transform scale-y-100 opacity-100"
            leave="transition duration-75 ease-out"
            leaveFrom="transform scale-y-100 opacity-100"
            leaveTo="transform scale-y-0 opacity-0"
          >
            <Disclosure.Panel className="mt-5">
              {faqs.map((faq, index) => (
                <div key={faq.question}>
                  <div className="flex items-center justify-start text-[#2CADE4]">
                    <div className="size-2 rounded-full bg-[#2CADE4]" />
                    <div className="w-2" />
                    <div className="text-[0.7em] font-semibold leading-[1.5em]">
                      {faq.question}
                    </div>
                  </div>
                  <div className="h-2" />
                  <div>
                    <pre
                      className={`${lang === "en" ? "font-poppins" : "font-sans"} w-full text-wrap text-[0.7em] font-normal leading-[1.5em]`}
                    >
                      {faq.answer}
                    </pre>
                    {index < faqs.length && <div className="h-4" />}
                  </div>
                </div>
              ))}
            </Disclosure.Panel>
          </Transition>
        </>
      )}
    </Disclosure>
  );
}

export function SupportContent({ lang, dict, supportData }: ComponentProps) {
  const getFaqsList = (dictData: any) => [
    {
      title: dictData["Support Product Overview"],
      items: [
        {
          question: dictData["Support BubblePal title"],
          answer: dictData["Support BubblePal content"],
        },
        {
          question: dictData["Support Suitable title"],
          answer: dictData["Support Suitable content"],
        },
      ],
    },
    {
      title: dictData["Support Usage"],
      items: [
        {
          question: dictData["Support Start Using title"],
          answer: dictData["Support Start Using content"],
        },
        {
          question: dictData["Support Operations title"],
          answer: dictData["Support Operations content"],
        },
        {
          question: dictData["Support Connect title"],
          answer: dictData["Support Connect content"],
        },
      ],
    },
    {
      title: dictData["Support Educational"],
      items: [
        {
          question: dictData["Support Interactions title"],
          answer: dictData["Support Interactions content"],
        },
        {
          question: dictData["Support Multilingual title"],
          answer: dictData["Support Multilingual content"],
        },
      ],
    },
    {
      title: dictData["Support Technical"],
      items: [
        {
          question: dictData["Support Maintenance title"],
          answer: dictData["Support Maintenance content"],
        },
        {
          question: dictData["Support Service title"],
          answer: dictData["Support Service content"],
        },
      ],
    },
    {
      title: dictData["Support Purchase"],
      items: [
        {
          question: dictData["Support Purchase title"],
          answer: dictData["Support Purchase content"],
        },
        {
          question: dictData["Support Exchange title"],
          answer: dictData["Support Exchange content"],
        },
        {
          question: dictData["Support Warranty title"],
          answer: dictData["Support Warranty content"],
        },
      ],
    },
  ];

  const faqsList = supportData || getFaqsList(dict);
  return (
    <div className="flex w-full items-center justify-center bg-white text-black">
      <div className="flex w-[32em] flex-col items-center justify-center">
        <div className="h-[2.6em]" />
        <div
          className="animate__animated animate__fadeInUp w-full text-start text-[1em] font-bold leading-[1.3em]"
          style={{ animationDelay: "1s" }}
        >
          {dict["Support faqs"]}
        </div>
        <div className="h-2" />
        {faqsList.map((faqs, index) => (
          <FaqContainer
            faqs={faqs.items!}
            key={faqs.title}
            lang={lang}
            style={{ animationDelay: `${1000 + (index + 1) * 500}ms` }}
            title={faqs.title!}
          />
        ))}
        <div className="h-[5em]" />
      </div>
    </div>
  );
}

export function SupportContentWithMobile({
  lang,
  supportData,
}: ComponentProps) {
  return (
    <div className="flex w-[19.2em] flex-col items-center justify-center bg-white text-black">
      {supportData.map((faqs, index) => (
        <FaqContainerWithMobile
          faqs={faqs.items!}
          key={faqs.title}
          lang={lang}
          style={{ animationDelay: `${1000 + (index + 1) * 500}ms` }}
          title={faqs.title!}
        />
      ))}
    </div>
  );
}
