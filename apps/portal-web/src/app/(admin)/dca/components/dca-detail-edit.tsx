"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { type UseFormReturn } from "react-hook-form";

import { AudioCropper } from "@/components/audio-cropper";
import { FormInput } from "@/components/forms/input";
import { FormTextarea } from "@/components/forms/textarea";
import { FormUpload } from "@/components/forms/upload";
import { Form } from "@/components/ui/form";
import { type DigitalContentDraft } from "@/features/digital-content-draft";

import { type EditFormData } from "./dca-detail-drawer-content";

interface DcaDetailEditProps {
  data: DigitalContentDraft;
  editForm: UseFormReturn<EditFormData>;
  handleRegionChange: (start: number, end: number) => void;
}

export function DcaDetailEdit({
  data,
  editForm,
  handleRegionChange,
}: DcaDetailEditProps) {
  const audioMeta = data.audioTrackMetadata;

  return (
    <div className="inline-flex w-1/2 flex-col items-start justify-start gap-6 self-stretch p-5">
      <Form {...editForm}>
        <div className="w-full space-y-6">
          {/* 音频 */}
          <div>
            <AudioCropper
              url={data.url}
              key={data.url}
              editable
              startTime={
                audioMeta?.cutPrefixMillisec
                  ? audioMeta.cutPrefixMillisec / 1000 // 转换为秒
                  : undefined
              }
              endTime={
                audioMeta?.cutSuffixMillisec
                  ? audioMeta.cutSuffixMillisec / 1000 // 转换为秒
                  : undefined
              }
              showCopyUrlButton={false}
              onRegionChange={handleRegionChange}
            />
          </div>

          {/* 文件名 */}
          <FormInput
            name="audioTrackMetadata.title"
            label="文件名"
            control={editForm.control}
            placeholder="请输入文件名"
          />

          {/* 封面图 */}
          <FormUpload
            label="封面图"
            accept="image/*"
            control={editForm.control}
            defaultFiles={audioMeta?.coverUrl ? [audioMeta.coverUrl] : []}
            dir={
              uploadPaths.digitalContentDraft.audioTrackMetadata.cover(
                data.id
              )
            }
            listType="media"
            mode="media"
            name="audioTrackMetadata.coverUrl"
            uploadInputClassName="w-[120px] h-[120px]"
            uploadItemPreviewClassName="w-[120px] h-[120px]"
            uploadItemClassName="w-[120px] h-[120px]"
            fileThumbnailClassName="w-[120px] h-[120px]"
          />

          {/* 作者 */}
          <FormInput
            name="audioTrackMetadata.author"
            label="作者"
            control={editForm.control}
            placeholder="请输入作者"
          />

          {/* 专辑名 */}
          <FormInput
            name="audioTrackMetadata.albumName"
            label="专辑名"
            control={editForm.control}
            placeholder="请输入专辑名"
          />

          {/* 发行时间 */}
          <FormInput
            name="audioTrackMetadata.publishTime"
            label="发行时间"
            control={editForm.control}
            placeholder="请输入发行时间"
          />

          {/* 风格 */}
          <FormInput
            name="audioTrackMetadata.genre"
            label="风格"
            control={editForm.control}
            placeholder="请输入风格"
          />

          {/* 歌词 */}
          <FormTextarea
            className="h-36"
            name="audioTrackMetadata.lyrics"
            label="歌词"
            control={editForm.control}
            placeholder="请输入歌词"
          />
        </div>
      </Form>
    </div>
  );
}
