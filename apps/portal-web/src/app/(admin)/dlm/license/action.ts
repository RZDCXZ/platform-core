"use server";

import { revalidatePath } from "next/cache";

import {
  createLicenseImportRecord,
  deleteLicenseImportRecord,
  listLicenseImportRecords,
  updateLicenseImportRecord,
} from "@/features/license-import-records";
import type {
  CreateLicenseImportRecordData,
  ListLicenseImportRecordQuery,
} from "@/features/license-import-records";
import { makeAction } from "@/lib/action";
import { routes } from "@/lib/route";

export const listLicenseImportRecordsByPartner = makeAction(
  async (query: ListLicenseImportRecordQuery) => {
    const result = await listLicenseImportRecords(query);
    return result;
  },
);

export const createLicenseImportRecordWithBaseInfo = makeAction(
  async (data: CreateLicenseImportRecordData) => {
    const created = await createLicenseImportRecord(data);
    revalidatePath(routes.apps.dlm.license.index.path);
    return created;
  },
);

export const deleteLicenseImportRecordById = makeAction(async (id: string) => {
  await deleteLicenseImportRecord(id);
  revalidatePath(routes.apps.dlm.license.index.path);
  return true;
});

export const updateLicenseImportRecordSubmitted = makeAction(
  async (id: string, submitted: boolean) => {
    const updated = await updateLicenseImportRecord(id, { submitted });
    revalidatePath(routes.apps.dlm.license.index.path);
    return updated;
  },
);
