"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { useDca } from "@/app/(admin)/dca/context";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import {
  digitalContentDraftStatusSearchUiList,
  digitalContentDraftTypeUiList,
} from "@/features/digital-content-draft/dto";
import { type User } from "@/features/user";
import { generateQueryString } from "@/helpers/search";

export function DcaSearch({ pageType }: { pageType?: string }) {
  const router = useRouter();
  const {
    filterForm,
    pageSize,
    sorting,
    showAssignTo,
    defaultStatus,
    assignTo,
    users,
  } = useDca();

  const typeOptions = useMemo(
    () =>
      digitalContentDraftTypeUiList.map((item) => ({
        label: item.text,
        value: item.value,
      })),
    [],
  );

  const statusSearchOptions = useMemo(
    () =>
      digitalContentDraftStatusSearchUiList
        .filter((item) =>
          pageType === "pending-review"
            ? item.value !== "EMTPY" // pending-review 页面不显示“无状态”
            : true,
        )
        .map((item) => ({
          label: item.text,
          value: item.value,
        })),
    [pageType],
  );

  const userOptions = useMemo(
    () =>
      users.map((item: User) => ({
        label: item.email || item.nickname || item.id,
        value: item.id,
      })),
    [users],
  );

  const searchColumns = [
    {
      label: "数字内容名称",
      name: "title_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="title_like"
          name="title_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "类型",
      name: "type",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="type"
          options={typeOptions}
          placeholder="请选择"
          allowClear
          multiple
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "状态",
      name: "status",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="status"
          options={statusSearchOptions}
          placeholder="请选择，可多选"
          allowClear
          multiple
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    ...(showAssignTo
      ? [
          {
            label: "评审人",
            name: "assignTo",
            renderComponent: (
              <FormCombobox
                control={filterForm.control}
                name="assignTo"
                options={userOptions}
                placeholder="请选择评审人"
                allowClear
                classNames="border-0 p-0 text-xs"
                searchAble
              />
            ),
          },
        ]
      : []),
    {
      label: "作者",
      name: "author",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="author"
          name="author"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "标签",
      name: "tags",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="tags"
          name="tags"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
  ];

  // 覆盖 handleSearch 方法，当有默认状态且用户清空所有状态选项时添加 status=ALL
  const handleSearch = filterForm.handleSubmit((data) => {
    const queryData = { ...data };

    // 如果有默认状态且 status 数组为空，说明用户主动取消了所有选项
    if (
      defaultStatus.length > 0 &&
      (!queryData.status || queryData.status.length === 0)
    ) {
      queryData.status = ["ALL"];
    }

    // 如果不显示 assignTo 字段，确保不包含该参数
    if (!showAssignTo) {
      delete queryData.assignTo;
    }

    const queryString = generateQueryString({
      ...queryData,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  });

  // 覆盖 reset 方法，根据 showAssignTo 决定是否包含 assignTo 参数
  const handleReset = () => {
    filterForm.reset();
    const resetData: Record<string, string | string[] | number | undefined> = {
      status: defaultStatus,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    };

    // 如果显示 assignTo 字段，则包含该参数
    if (showAssignTo && assignTo) {
      resetData.assignTo = assignTo;
    }

    const queryString = generateQueryString(resetData);
    router.push(`?${queryString}`);
  };

  return (
    <SearchForm
      columns={searchColumns}
      isLoading={false}
      onReset={handleReset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}
