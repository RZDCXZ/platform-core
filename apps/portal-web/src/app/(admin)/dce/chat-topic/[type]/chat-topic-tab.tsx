'use client';

import Link from 'next/link';

import { routes } from '@/lib/routes';

import { DceChatTopicPage } from './type';
import { useChatTopic } from './use-chat-topic';

interface TabItem {
  label: string;
  url: string;
  key: DceChatTopicPage;
}
const tabItems: TabItem[] = [
  {
    label: '基本信息',
    url: routes.apps.dce.chatTopic.show.path(DceChatTopicPage.BASE_INFO),
    key: DceChatTopicPage.BASE_INFO,
  },
  {
    label: '技术信息',
    url: routes.apps.dce.chatTopic.show.path(DceChatTopicPage.TECH_INFO),
    key: DceChatTopicPage.TECH_INFO,
  },
];

export default function ChatTopicTab() {
  const { type } = useChatTopic();
  return (
    <div className="flex gap-8 items-start text-[14px] leading-6">
      {tabItems.map((tab) => (
        <Link
          className={tab.key === type ? 'text-[#1677FF] underline' : ''}
          href={tab.url}
          key={tab.key}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
