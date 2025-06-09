"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { FormSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
import { SearchForm } from "@/components/search-form";

import { useCharacters } from "./use-character";

function CharacterSearchBar() {
  const {
    reset,
    handleSearch,
    tagsOptions,
    chatTopicOptions,
    voiceOptions,
    filterForm,
  } = useCharacters();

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
          classNames={searchFormInputClassName}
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
          classNames={searchFormInputClassName}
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
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "角色性别",
      name: "gender",
      renderComponent: (
        <FormSelect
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
          allowClear
          classNames={searchFormSelectClassNames}
        />
      ),
    },
    {
      label: "角色标签",
      name: "tags",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          id="tags"
          instanceId="tags"
          isMulti
          name="tagIds"
          options={tagsOptions}
          placeholder="标签"
          allowClear
          classNames={searchFormSelectClassNames}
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
          classNames={searchFormInputClassName}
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
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "已配置聊天主题",
      name: "chatTopicIds",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          id="chatTopicIds"
          isMulti
          name="chatTopicIds"
          options={chatTopicOptions}
          placeholder="已配置聊天主题"
          allowClear
          classNames={searchFormSelectClassNames}
        />
      ),
    },
    {
      label: "已配置声音",
      name: "voiceIds",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          id="voiceIds"
          isMulti
          name="voiceIds"
          options={voiceOptions}
          placeholder="已配置声音"
          allowClear
          classNames={searchFormSelectClassNames}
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
