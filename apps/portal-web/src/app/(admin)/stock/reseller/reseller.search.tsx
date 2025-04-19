'use client';

import React from 'react';

import { FormInput } from '@repo/ui/forms';

import { SearchForm } from '@/components/search-form';

import { useReseller } from './use-reseller';

function ResellerSearchBar() {
  const { reset, handleSearch, filterControl } = useReseller();

  const searchColumns = [
    {
      label: '经销商名',
      name: 'name_like',
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="name_like"
          name="name_like"
          placeholder="经销商名"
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

export default ResellerSearchBar;
