"use client";

import { asUploadButton } from "@rpldy/upload-button";
import { UploadIcon } from "lucide-react";

import { Button } from "../../button";

import type { UploadButtonProps } from "@rpldy/upload-button";

export const SimpleUploadButton = asUploadButton((props: UploadButtonProps) => (
  <Button
    color="primary"
    size="sm"
    startIcon={<UploadIcon size={18} />}
    {...props}
  />
));
