"use client";

import { asUploadButton } from "@rpldy/upload-button";
import { UploadIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { UploadButtonProps } from "@rpldy/upload-button";

export const SimpleUploadButton = asUploadButton((props: UploadButtonProps) => (
  <Button color="primary" size="sm" {...props}>
    <UploadIcon size={18} />
  </Button>
));
