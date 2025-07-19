"use server";

import { lodash } from "@repo/ts-utils/lodash";

import { fileTypeMap } from "@/components/upload-with-resource/constants";
import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import { listResource, createResource } from "@/features/resource";
import {
  createResourceLabel,
  listResourceLabel,
  toPresetLabels,
} from "@/features/resource-label";

interface SyncResourceParams {
  md5Metadata: string;
  name: string;
  fileUrl: string;
  contentType: string;
  labelKeys?: string;
}

export async function syncResourceAction({
  md5Metadata,
  name,
  fileUrl,
  contentType,
  labelKeys,
}: SyncResourceParams) {
  try {
    // Get user scope to determine partner
    const currentUser = await getMyInfo();
    const partner = await getPartner(`loginNsKey:${currentUser.scope}`);

    if (partner) {
      // Check if resource already exists with this MD5 hash
      const existingResources = await listResource({
        key: [md5Metadata],
        partnerId: partner.id,
        limit: 1,
      });
      // If resource doesn't exist, create it
      if (existingResources.result.length === 0) {
        let labelIds: string[] = [];
        // Convert labelKeys to labelIds if provided
        if (labelKeys) {
          const presetLabelKeys = labelKeys
            .split(",")
            .map((key) => key.trim())
            .filter(Boolean);
          if (presetLabelKeys.length > 0) {
            // Get existing labels
            const { result: existingLabels } = await listResourceLabel({
              partnerId: partner.id,
              limit: 1000,
              key: presetLabelKeys,
            });

            const existingKeys = lodash.uniq(
              existingLabels.map((label) => label.key),
            );
            const missingKeys = presetLabelKeys.filter(
              (key) => !existingKeys.includes(key),
            );

            // Create missing labels
            if (missingKeys.length) {
              const newLabelsData = toPresetLabels(missingKeys);

              const newLabels = await Promise.all(
                newLabelsData.map((label) =>
                  createResourceLabel({ ...label, partnerId: partner.id }),
                ),
              );

              existingLabels.push(...newLabels);
            }

            labelIds = existingLabels.map((label) => label.id);
          }
        }

        // Remove file extension from name for resource sync
        const nameWithoutExtension =
          name.split(".").slice(0, -1).join(".") || name;

        // Determine content type with proper file extension handling
        if (!contentType || contentType.includes("octet-stream")) {
          const extension = name.split(".").pop()?.toLowerCase();
          contentType = fileTypeMap[extension || "default"];
        }

        // Create new resource
        await createResource({
          partnerId: partner.id,
          key: md5Metadata,
          name: nameWithoutExtension,
          url: fileUrl,
          contentType,
          labelIds: labelIds.length > 0 ? labelIds : undefined,
        });
      }
    }
  } catch (syncError) {
    // Log sync error but don't fail the upload
    console.error("Resource sync error:", syncError);
    throw syncError;
  }
}
