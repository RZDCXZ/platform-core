"use server";

import { lodash } from "@repo/ts-utils/lodash";

import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import {
  createResource,
  findResourceByPartnerAndKey,
  mergeLabelsToResource,
} from "@/features/resource";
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
  labelKeys?: string[];
}

/**
 * 处理标签逻辑 - 查找现有标签并创建缺失的标签
 */
async function processLabels(labelKeys: string[], partnerId: string): Promise<string[]> {
  if (!labelKeys || labelKeys.length === 0) return [];

  const presetLabelKeys = labelKeys
    .map((key) => key.trim())
    .filter(Boolean);

  if (presetLabelKeys.length === 0) return [];

  // 获取现有标签
  const { result: existingLabels } = await listResourceLabel({
    partnerId,
    limit: 1000,
    key: presetLabelKeys,
  });

  const existingKeys = lodash.uniq(
    existingLabels.map((label) => label.key),
  );
  const missingKeys = presetLabelKeys.filter(
    (key) => !existingKeys.includes(key),
  );

  // 创建缺失的标签
  if (missingKeys.length) {
    const newLabelsData = toPresetLabels(missingKeys);
    const newLabels = await Promise.all(
      newLabelsData.map((label) =>
        createResourceLabel({ ...label, partnerId }),
      ),
    );
    existingLabels.push(...newLabels);
  }

  return existingLabels.map((label) => label.id);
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
      const existingResource = await findResourceByPartnerAndKey(
        partner.id,
        md5Metadata,
      );

      // Process labels for both creation and merging scenarios
      const labelIds = await processLabels(labelKeys || [], partner.id);

      if (!existingResource) {
        // Resource doesn't exist, create it
        const nameWithoutExtension =
          name.split(".").slice(0, -1).join(".") || name;

        await createResource({
          partnerId: partner.id,
          key: md5Metadata,
          name: nameWithoutExtension,
          url: fileUrl,
          contentType,
          labelIds: labelIds.length > 0 ? labelIds : undefined,
        });
      } else {
        // Resource already exists, merge labels if provided
        if (labelIds.length > 0) {
          await mergeLabelsToResource(
            existingResource.id,
            labelIds,
            partner.id,
          );
        }
      }
    }
  } catch (syncError) {
    // Log sync error but don't fail the upload
    console.error("Resource sync error:", syncError);
    throw syncError;
  }
}
