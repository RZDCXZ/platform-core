"use client";

import { useState } from "react";

import { createHookedContext } from "../../lib/context/create-hooked-context";

const useHook = () => {
  const [replaceFileId, setReplaceFileId] = useState<string>("");

  return {
    replaceFileId,
    setReplaceFileId,
  };
};

const [useFileUpload, FileUploadProvider] = createHookedContext(useHook);
export { useFileUpload, FileUploadProvider };
