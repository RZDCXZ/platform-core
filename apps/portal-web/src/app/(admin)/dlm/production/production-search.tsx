"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { SearchForm } from "@/components/search-form";

import { useProduction } from "./use-production";

function ProductionSearchBar() {
  const {
    filterForm,
    mfrOptions,
    sellerOptions,
    seriesOptions,
    productSearchOptions,
    reset,
    handleSearch,
  } = useProduction();
  const columns = [
    {
      label: "制造商",
      name: "mfrId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="mfrId"
          options={mfrOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "销售渠道",
      name: "sellerId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="sellerId"
          options={sellerOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "设备系列",
      name: "seriesId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="seriesId"
          options={seriesOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "产品",
      name: "sku",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="sku"
          options={productSearchOptions}
          placeholder="请选择"
          allowClear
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

export default ProductionSearchBar;
