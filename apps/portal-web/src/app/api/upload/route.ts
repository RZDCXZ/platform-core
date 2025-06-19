import crypto from "crypto";

import { lodash } from "@repo/ts-utils/lodash";
import { NextResponse } from "next/server";

import { listPresetResourceLabelByPartner } from "@/app/(admin)/action";
import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import { listResource, createResource } from "@/features/resource";
import { getFileNameUUID, getFileSuffix, mutiload } from "@/lib/s3";

import type { NextRequest } from "next/server";

export const POST = async (req: NextRequest) => {
  const formData = await req.formData();
  const body = Object.fromEntries(formData);

  const rawFile = body.file;
  const dir = (body.dir as string) || "";
  const hashFile = Boolean(body.hashFile || true);
  const shouldDownload = body.download === "true";
  const syncResource = Boolean(body.syncResource) || false;
  const labelKeys = (body.labelKeys as string) || "";

  try {
    let fileData: Blob | null = null;
    let name = "";

    if (rawFile instanceof File) {
      // Traditional upload
      fileData = rawFile;
      name = rawFile.name;
    } else if (typeof rawFile === "string" && rawFile.startsWith("http")) {
      if (!shouldDownload) {
        // Not downloading, just return link info
        return NextResponse.json({
          success: true,
          data: {
            name: rawFile.split("/").pop() || getFileNameUUID(),
            key: rawFile,
            url: rawFile,
          },
        });
      }

      // Remote resource fetch
      const response = await fetch(rawFile);
      if (!response.ok) throw new Error("URL_FETCH_FAILED");

      const arrayBuffer = await response.arrayBuffer();
      const contentType =
        response.headers.get("content-type") || "application/octet-stream";

      fileData = new Blob([arrayBuffer], { type: contentType });
      name = rawFile.split("/").pop() || getFileNameUUID();
    }

    if (!fileData) {
      return NextResponse.json(
        {
          success: false,
          error: "NO_VALID_FILE_OR_URL",
        },
        { status: 400 },
      );
    }

    const fileName = getFileNameUUID() + getFileSuffix(name);
    const objName = dir ? `${lodash.trim(dir, "/")}/${fileName}` : fileName;
    let md5Metadata: string | undefined;

    // Calculate MD5 if hashFile is true OR syncResource is true
    if (hashFile || syncResource) {
      const arrayBuffer = await (rawFile as File).arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      md5Metadata = crypto.createHash("md5").update(buffer).digest("hex");
    }

    const res = await mutiload({
      objName,
      file: fileData,
      md5Metadata,
    });

    if (res.errCode === 1) {
      return NextResponse.json({
        success: false,
        data: null,
        error: {
          code: "UPLOAD_FAILED",
          message: "upload failed",
        },
      });
    }

    // Handle resource sync if enabled

    if (syncResource && md5Metadata) {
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
              const keys = labelKeys
                .split(",")
                .map((key) => key.trim())
                .filter(Boolean);
              if (keys.length > 0) {
                const labels = await listPresetResourceLabelByPartner(keys);
                if (labels.success && labels.data) {
                  labelIds = labels.data.map((label) => label.id);
                }
              }
            }

            // Remove file extension from name for resource sync
            const nameWithoutExtension =
              name.split(".").slice(0, -1).join(".") || name;

            // Determine content type with proper file extension handling
            let contentType = fileData.type;
            contentType = name.toLowerCase().endsWith(".riv")
              ? "application/rive"
              : "application/octet-stream";

            // Create new resource
            await createResource({
              partnerId: partner.id,
              key: md5Metadata,
              name: nameWithoutExtension,
              url: res.url || "",
              contentType,
              labelIds: labelIds.length > 0 ? labelIds : undefined,
            });
          }
        }
      } catch (syncError) {
        // Log sync error but don't fail the upload
        console.error("Resource sync error:", syncError);
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        name,
        key: objName,
        url: res.url || "",
        hash: md5Metadata || "",
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: {
          code: "UPLOAD_FAILED",
          message: "upload failed",
        },
      },
      { status: 500 },
    );
  }
};
