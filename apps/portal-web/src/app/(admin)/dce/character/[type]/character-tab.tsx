'use client';

import Link from 'next/link';

import { routes } from '@/lib/routes';

import { DceCharacterPage } from './type';
import { useCharacter } from './use-character';

interface TabItem {
  label: string;
  url: string;
  key: DceCharacterPage;
}
const tabItems: TabItem[] = [
  {
    label: '基本信息',
    url: routes.apps.dce.character.show.path(DceCharacterPage.BASE_INFO),
    key: DceCharacterPage.BASE_INFO,
  },
  {
    label: '技术信息',
    url: routes.apps.dce.character.show.path(DceCharacterPage.TECH_INFO),
    key: DceCharacterPage.TECH_INFO,
  },
];

export default function CharacterTab() {
  const { type } = useCharacter();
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
