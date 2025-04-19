'use client';

import { FormSelect } from '@repo/ui/forms';

import { SearchForm } from '@/components/search-form';

import { DceCharacterPage, genderOptions } from './type';
import { useCharacter } from './use-character';

function CharacterSearchBar() {
  const {
    type,
    filterControl,
    reset,
    handleSearch,
    tagOptions,
    voiceOptions,
    tunedLlmOptions,
  } = useCharacter();
  const baseColumns = [
    {
      label: '角色性别',
      name: 'gender',
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
          id="gender"
          name="gender"
          options={genderOptions}
          placeholder="角色性别"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: '标签',
      name: 'tagIds',
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
          id="tagIds"
          isMulti
          name="tagIds"
          options={tagOptions}
          placeholder="标签"
          showClear
          size="sm"
        />
      ),
    },
  ];

  const techColumns = [
    {
      label: '声音资源',
      name: 'voiceId',
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
          id="voiceId"
          name="voiceId"
          options={voiceOptions}
          placeholder="声音资源"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: '预训练大模型',
      name: 'tunedLLMId',
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
          id="tunedLLMId"
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="预训练大模型"
          showClear
          size="sm"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={type === DceCharacterPage.BASE_INFO ? baseColumns : techColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
    />
  );
}

export default CharacterSearchBar;
