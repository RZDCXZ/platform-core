"use client";

import { FormSelect } from "@repo/ui/forms";

import { FormInput } from "@/components/forms/input";
import { SearchForm } from "@/components/search-form";

import { useCharacters } from "./use-character";

function CharacterSearchBar() {
  const { reset, handleSearch, tagsOptions, chatTopicOptions, filterForm } =
    useCharacters();

  const searchColumns = [
    {
      label: "角色名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="角色名称"
          allowClear
        />
      ),
    },
    {
      label: "角色 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="id"
          name="id"
          placeholder="角色 ID"
          allowClear
        />
      ),
    },
    {
      label: "角色系列",
      name: "series",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="series"
          name="series"
          placeholder="角色系列"
          allowClear
        />
      ),
    },
    {
      label: "角色性别",
      name: "gender",
      renderComponent: (
        <FormSelect
          className="w-full !border-0 focus:!outline-0"
          control={filterForm.control}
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
          control={filterForm.control}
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
      name: "designerName",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          name="designerName"
          placeholder="创作者名称"
          allowClear
        />
      ),
    },
    {
      label: "动画作者名称",
      name: "animatorName",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          name="animatorName"
          placeholder="动画作者名称"
          allowClear
        />
      ),
    },
    {
      label: "已配置聊天主题",
      name: "chatTopicTitle",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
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
      form={filterForm}
    />
  );
}

export default CharacterSearchBar;
