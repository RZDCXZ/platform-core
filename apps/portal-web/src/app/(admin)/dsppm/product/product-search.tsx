"use client";

import { FormInput } from "@/components/forms/input";
import { SearchForm } from "@/components/search-form";

import { useProduct } from "./use-product";

function ProductSearchBar() {
  const { filterForm, reset, handleSearch } = useProduct();
  const baseColumns = [
    {
      label: "产品 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="id"
          name="id"
          placeholder="产品ID"
          allowClear
        />
      ),
    },
    {
      label: "产品名",
      name: "name",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name"
          name="name"
          placeholder="产品名"
          allowClear
        />
      ),
    },
    {
      label: "产品代号",
      name: "model",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="model"
          name="model"
          placeholder="产品代号"
          allowClear
        />
      ),
    },
    {
      label: "SKU",
      name: "sku",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="sku"
          name="sku"
          placeholder="SKU"
          allowClear
        />
      ),
    },
    {
      label: "条码",
      name: "barCode",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="barcode"
          name="barcode"
          placeholder="条码"
          allowClear
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={baseColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default ProductSearchBar;
