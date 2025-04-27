"use client";

/* eslint-disable @typescript-eslint/no-unsafe-argument -- 遗留问题 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 遗留问题 */
import React, { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@repo/ui/button";
import { UploadIcon } from "@repo/ui/icons";
import { Textarea } from "@repo/ui/textarea";
import * as XLSX from "xlsx";

import { useToast } from "@/hooks/use-toast";

interface DrawerContentProps {
  label: string;
  value?: string | string[];
  onChange?: (value: string[]) => void;
  validate?: (value: string) => boolean;
  onError?: (hasError: boolean) => void;
}

export function UploadableTextarea({
  label,
  value,
  onChange,
  validate,
  onError,
}: DrawerContentProps) {
  const toaster = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  // State variable to manage content
  const [content, setContent] = useState<string>(
    Array.isArray(value) ? value.join("\n") : value || "",
  );

  // Update content when value prop changes
  useEffect(() => {
    setContent(Array.isArray(value) ? value.join("\n") : value || "");
  }, [value]);

  const [validContent, invalidContent] = useMemo(() => {
    if (!content) {
      return [[], []];
    }

    return content
      .split("\n")
      .filter((item) => item.trim() !== "") // 过滤掉空白行
      .reduce<[string[], string[]]>(
        (acc, item) => {
          if (validate && !validate(item)) {
            acc[1].push(item); // 不符合验证规则的项
          } else {
            acc[0].push(item); // 符合验证规则的项
          }
          return acc;
        },
        [[], []],
      );
  }, [content, validate]);

  useEffect(() => {
    onError?.(invalidContent.length > 0);
  }, [invalidContent, onError]);

  const readFile = async (file: File): Promise<Uint8Array> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        resolve(new Uint8Array(arrayBuffer));
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const readXlsx = (fileData: Uint8Array): string[] => {
    const workbook = XLSX.read(fileData, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    return data
      .filter(
        (row: any) =>
          Object.values(row)[0] !== undefined && Object.values(row)[0] !== null,
      )
      .map((row: any) => String(Object.values(row)[0]));
  };

  const handleFileInpoutChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    if (file.size === 0) {
      toaster.error("上传的文件为空");
      return;
    }
    const fileData = await readFile(file);
    const rows = readXlsx(fileData);

    // Merge with existing content and remove duplicates
    setContent((prevContent) => {
      const existingValue = prevContent
        ? prevContent.split("\n").filter((line) => line.trim() !== "")
        : [];
      const newValueArray = Array.from(new Set([...existingValue, ...rows]));
      const newContent = newValueArray.join("\n");

      // Call onChange with the new merged array
      onChange?.(newValueArray);

      return newContent;
    });
  };

  // When the user modifies the textarea, update the state and call onChange
  const handleTextareaInputChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    const newContent = e.target.value;
    const newValue = Array.from(
      new Set(newContent.split("\n").filter((line) => line.trim() !== "")),
    );
    setContent(newContent);
    onChange?.(newValue);
  };

  return (
    <>
      <p className="pt-4 pb-2">
        已输入 {validContent.length + invalidContent.length} 个条件
      </p>
      <Textarea
        className="w-full focus:!outline-0"
        onChange={handleTextareaInputChange} // Update content and call onChange when modified
        rows={10}
        value={content} // Use the state variable for the textarea content
      />
      {invalidContent.length > 0 && (
        <div className="mt-3">
          <span className="text-error text-sm">
            {label}格式错误,请检查后重新输入 :
          </span>
          {invalidContent.map((item, index) => (
            <p className="text-error text-sm my-1" key={`${index + 1}`}>
              {item}
            </p>
          ))}
        </div>
      )}
      <div className="mt-8">
        <Button
          color="primary"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          size="sm"
          startIcon={<UploadIcon size={14} />}
        >
          上传文件
        </Button>
        <input
          accept=".xlsx, .xls"
          hidden
          onChange={handleFileInpoutChange}
          ref={fileInputRef}
          type="file"
        />
        <p className="text-[12px] text-base-content/60 pt-1">
          支持excel文件,每行一个{label}
        </p>
      </div>
    </>
  );
}
