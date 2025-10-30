"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { genderOptions } from "@/features/character/dto";

import { useCharacter } from "./use-character";

function CharacterSearchBar() {
  const {
    filterForm,
    reset,
    handleSearch,
    tagOptions,
    voiceOptions,
    scopesOptions,
    chatTopicOptions,
    deviceSeriesOptions,
    tunedLlmOptions,
    labelOptions,
  } = useCharacter();

  const columns = [
    {
      label: "角色名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "角色性别",
      name: "gender",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="gender"
          options={genderOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "标签",
      name: "tagIds",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          multiple
          name="tagIds"
          options={tagOptions}
          searchAble
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "声音资源",
      name: "voiceId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="voiceId"
          options={voiceOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "预训练大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "Label",
      name: "labelIds",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="labelIds"
          options={labelOptions}
          multiple
          searchAble
          placeholder="请选择 Label"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "已上架于 APP",
      name: "searchShelfToScopes",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="searchShelfToScopes"
          options={scopesOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          multiple
        />
      ),
    },
    {
      label: "已上架于设备系列",
      name: "searchShelfToDeviceSeries",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="searchShelfToDeviceSeries"
          options={deviceSeriesOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          multiple
        />
      ),
    },
    {
      label: "已配置声音",
      name: "searchShelfByVoices",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="searchShelfByVoices"
          options={voiceOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          multiple
        />
      ),
    },
    {
      label: "已配置聊天主题",
      name: "searchShelfByChatTopics",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="searchShelfByChatTopics"
          options={chatTopicOptions}
          multiple
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={columns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default CharacterSearchBar;
