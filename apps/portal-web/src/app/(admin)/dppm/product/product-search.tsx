"use client";

import { FormInput } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";
import { useProduct } from "./use-product";

function ProductSearchBar() {
  const { filterControl, reset, handleSearch } = useProduct();
  const baseColumns = [
    {
      label: "产品 ID",
      name: "id",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="id"
          name="id"
          placeholder="产品ID"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "产品名",
      name: "name",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="name"
          name="name"
          placeholder="产品名"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "产品代号",
      name: "model",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="model"
          name="model"
          placeholder="产品代号"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "SKU",
      name: "sku",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="sku"
          name="sku"
          placeholder="SKU"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "条码",
      name: "barCode",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="barcode"
          name="barcode"
          placeholder="条码"
          showClear
          size="sm"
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
    />
  );
}

export default ProductSearchBar;
