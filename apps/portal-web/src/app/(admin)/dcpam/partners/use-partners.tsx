'use client';

import { useEffect } from 'react';

import type { SortingState } from '@repo/ui/data-table';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { type Partner } from '@/features/partner';
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from '@/helpers/search';
import { createHookedContext } from '@/hooks/create-hooked-context';

import type { SearchPartnerSchemaType } from './schema';

interface HookProp {
  partners: Partner[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  partners,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    control: filterControl,
    setValue,
    watch,
    reset,
    handleSubmit,
  } = useForm({
    defaultValues: {
      name_like: '',
      fullName_like: '',
      loginNsKey: '',
      loginEmailDomain: '',
      contactName: '',
      contactNum: '',
    },
  });
  useEffect(() => {
    parseAndSetFormValues<SearchPartnerSchemaType>(
      searchParams,
      setValue,
      watch,
    );
  }, [searchParams, setValue, watch]);
  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  });
  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...watch(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...watch(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };
  return {
    reset,
    partners,
    filterControl,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
  };
};

const [usePartners, PartnersProvider] = createHookedContext(useHook);
export { usePartners, PartnersProvider };
