"use server";

import { revalidatePath } from "next/cache";

import {
  createMarkdownContent,
  deleteMarkdownContent,
  getMarkdownContent,
  listMarkdownContents,
  updateMarkdownContent,
} from "@/features/document";
import type {
  CreateMarkdownContentDto,
  ListMarkdownContentsQuery,
  UpdateMarkdownContentDto,
} from "@/features/document";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listDocumentAction = makeAction(
  async (query: ListMarkdownContentsQuery = {}) => {
    const result = await listMarkdownContents(query);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.document.view],
    },
  },
);

export const getDocumentAction = makeAction(
  async (id: string) => {
    const result = await getMarkdownContent(id);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.document.view],
    },
  },
);

export const createDocumentAction = makeAction(
  async (data: CreateMarkdownContentDto) => {
    const result = await createMarkdownContent(data);
    revalidatePath(routes.apps.owc.document.path, "layout");
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.document.edit],
    },
  },
);

export const updateDocumentAction = makeAction(
  async (id: string, data: UpdateMarkdownContentDto) => {
    const result = await updateMarkdownContent(id, data);
    revalidatePath(routes.apps.owc.document.path, "layout");
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.document.edit],
    },
  },
);

export const deleteDocumentAction = makeAction(
  async (id: string) => {
    await deleteMarkdownContent(id);
    revalidatePath(routes.apps.owc.document.path, "layout");
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.document.edit],
    },
  },
);
