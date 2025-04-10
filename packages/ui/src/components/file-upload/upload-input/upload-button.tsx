"use client";

import type { UploadButtonProps } from "@rpldy/upload-button";
import { asUploadButton } from "@rpldy/upload-button";
import { UploadIcon } from "lucide-react";

import { Button } from "../../button";

export const SimpleUploadButton = asUploadButton((props: UploadButtonProps) => {
  return (
    <Button
      color="primary"
      size="sm"
      startIcon={<UploadIcon size={18} />}
      {...props}
    />
  );
});
