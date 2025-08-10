"use client";

import React from "react";

import { useResource } from "@/app/(admin)/resources/use-resource";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class.ts";
import { Form, FormLabel } from "@/components/ui/form";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function ResourceSearchBar() {
  const { handleSearch, filterForm } = useResource();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const contentTypeOptions = [
    { label: "全部", value: "" },
    { label: "图片", value: "image/" },
    { label: "GIF", value: "image/gif" },
    { label: "RIV", value: "application/rive" },
    { label: "视频", value: "video/" },
  ];

  const handleContentTypeChange = (value: string) => {
    filterForm.setValue("contentTypeStart", value);
    // 当选择"图片"时，排除GIF类型
    if (value === "image/") {
      filterForm.setValue("contentTypeNotStart", "image/gif");
    } else {
      filterForm.setValue("contentTypeNotStart", "");
    }
    handleSearch();
  };

  return (
    <Form {...filterForm}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
      >
        <div className="bg-card border-border flex flex-wrap justify-between gap-2 rounded-lg border-[0.5px] p-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          {/* 表单项 */}
          <div className="grid flex-1 grid-cols-[repeat(auto-fill,280px)] items-start gap-3">
            <div className="border-border flex w-full items-center gap-2 rounded-lg border-[0.5px] px-3 py-[6.5px]">
              <FormLabel
                className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]"
                htmlFor="name"
              >
                资源名
              </FormLabel>
              <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
              <div className="w-full">
                <FormInput
                  control={filterForm.control}
                  id="name"
                  name="name"
                  placeholder="资源名"
                  allowClear
                  classNames={searchFormInputClassName}
                  onKeyDown={handleKeyDown}
                />
              </div>
            </div>
            <div className="flex w-fit items-center">
              <Tabs
                value={filterForm.watch("contentTypeStart") || ""}
                onValueChange={handleContentTypeChange}
              >
                <TabsList className="grid h-8 grid-cols-5 rounded p-1">
                  {contentTypeOptions.map((option) => (
                    <TabsTrigger
                      key={option.value}
                      value={option.value}
                      className="text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground h-6 cursor-pointer px-3 py-1 text-xs font-normal data-[state=active]:rounded-[6px] data-[state=active]:shadow-none"
                    >
                      {option.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}

export default ResourceSearchBar;
