"use client";

/* eslint-disable @typescript-eslint/no-unsafe-argument -- 遗留问题 */
/* eslint-disable @typescript-eslint/no-explicit-any -- 遗留问题 */

import { PlusIcon } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface DrawerContentProps {
  label: string;
  value?: string | string[];
  onChange?: (value: string[]) => void;
  validate?: (value: string) => boolean;
  onError?: (hasError: boolean) => void;
  className?: string;
}

export function UploadableTextarea({
  label,
  value,
  onChange,
  validate,
  onError,
  className,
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

  const readFile = async (file: File): Promise<Uint8Array> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        resolve(new Uint8Array(arrayBuffer));
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });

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
      <p className="text-foreground/60 pb-2 pt-5">
        已输入 {validContent.length + invalidContent.length} 个条件
      </p>
      <Textarea
        className={cn(
          "focus:outline-0! h-100 text-foreground/80 w-[420px] rounded-lg text-sm leading-5 !ring-0",
          className,
        )}
        onChange={handleTextareaInputChange} // Update content and call onChange when modified
        rows={10}
        value={content} // Use the state variable for the textarea content
      />
      {invalidContent.length > 0 && (
        <div className="border-border mt-3 border-b pb-6">
          <span className="text-error text-sm">
            {label}格式错误,请检查后重新输入 :
          </span>
          {invalidContent.map((item, index) => (
            <p className="text-error my-1 text-sm" key={`${index + 1}`}>
              {item}
            </p>
          ))}
        </div>
      )}
      <div className="mt-6">
        <Button
          className="rounded-lg"
          variant="outline"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
          size="sm"
        >
          <PlusIcon size={14} />
          上传文件
        </Button>
        <input
          accept=".xlsx, .xls"
          hidden
          onChange={handleFileInpoutChange}
          ref={fileInputRef}
          type="file"
        />
        <p className="text-foreground/60 pt-2 text-sm">
          支持excel文件,每行一个{label}
        </p>
      </div>
    </>
  );
}
