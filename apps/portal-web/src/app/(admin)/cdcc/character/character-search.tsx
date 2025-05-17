"use client";

import { FormInput, FormSelect } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";

import { useCharacters } from "./use-character";

function CharacterSearchBar() {
  const { reset, handleSearch, filterControl, tagsOptions, chatTopicOptions } =
    useCharacters();

  const searchColumns = [
    {
      label: "角色名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="name_like"
          name="name_like"
          placeholder="角色名称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "角色 ID",
      name: "id",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="id"
          name="id"
          placeholder="角色 ID"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "角色系列",
      name: "series",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="series"
          name="series"
          placeholder="角色系列"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "角色性别",
      name: "gender",
      renderComponent: (
        <FormSelect
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="gender"
          name="gender"
          options={[
            {
              label: "Boy",
              value: "MALE",
            },
            {
              label: "Girl",
              value: "FEMALE",
            },
            {
              label: "Unknown",
              value: "UNKNOWN",
            },
          ]}
          placeholder="角色性别"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "角色标签",
      name: "tags",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterControl}
          id="tags"
          instanceId="tags"
          isMulti
          name="tagIds"
          options={tagsOptions}
          placeholder="标签"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "创作者名称",
      name: "designer.name",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="designer.name"
          name="designer.name"
          placeholder="创作者名称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "动画作者名称",
      name: "animator.name",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="animator.name"
          name="animator.name"
          placeholder="动画作者名称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "已配置聊天主题",
      name: "chatTopicTitle",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterControl}
          id="chatTopicTitle"
          isMulti
          name="chatTopicTitle"
          options={chatTopicOptions}
          placeholder="已配置聊天主题"
          showClear
          size="sm"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={searchColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
    />
  );
}

export default CharacterSearchBar;
