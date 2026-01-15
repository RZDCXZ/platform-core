"use server";

import { portal } from "src/lib/sdk";

import { type IResponsePaginated } from "@/types/actions";

import { toLicenseImportRecord } from "./dto";

import type {
  CreateLicenseImportRecordData,
  ListLicenseImportRecordQuery,
  LicenseImportRecord,
  UpdateLicenseImportRecordDto,
} from "./type";

export async function listLicenseImportRecords(
  query: ListLicenseImportRecordQuery,
): Promise<IResponsePaginated<LicenseImportRecord>> {
  const { limit, offset, sort, count, ...rest } = query;
  const res = await portal.listLicenseImportRecord({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toLicenseImportRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createLicenseImportRecord(
  data: CreateLicenseImportRecordData,
) {
  const res = await portal.createLicenseImportRecord({
    body: data,
  });
  return toLicenseImportRecord(res.data);
}

export async function deleteLicenseImportRecord(id: string) {
  const res = await portal.deleteLicenseImportRecord({
    path: {
      recordId: id,
    },
  });
  return res.data;
}

export async function updateLicenseImportRecord(
  id: string,
  data: UpdateLicenseImportRecordDto,
) {
  const res = await portal.updateLicenseImportRecord({
    path: {
      recordId: id,
    },
    body: data,
  });
  return toLicenseImportRecord(res.data);
}
