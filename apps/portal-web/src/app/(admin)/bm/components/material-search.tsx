"use client";

import { useRouter } from "next/navigation";

import { useMaterial } from "@/app/(admin)/bm/context";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { materialTypeTreeOptions } from "@/features/material";
import { generateQueryString } from "@/helpers/search";

export function MaterialSearch() {
  const router = useRouter();
  const { filterForm, pageSize, sorting, supplierOptions } = useMaterial();

  const searchColumns = [
    {
      label: "物料名称",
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
      label: "物料号",
      name: "code",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="code"
          name="code"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "分类",
      name: "type",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="type"
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
          options={materialTypeTreeOptions}
          treeMode
          popoverClassName="min-w-[310px]"
        />
      ),
    },
    {
      label: "供应商",
      name: "supplierId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="supplierId"
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
          searchAble
          options={supplierOptions}
        />
      ),
    },
  ];

  const handleSearch = filterForm.handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  });

  const handleReset = () => {
    filterForm.reset();
    const queryString = generateQueryString({
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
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
