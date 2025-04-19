'use client';

import React, { useEffect, useMemo, useState } from 'react';

import { lodash } from '@repo/ts-utils/lodash';
import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Drawer } from '@repo/ui/drawer';
import { cn } from '@repo/ui/helpers';
import { XIcon } from '@repo/ui/icons';

import { UploadableTextarea } from '@/components/uploadable-textarea';

interface StockStatsTextFilterProps {
  onChange?: (value: string[]) => void;
  value?: string[] | string;
  label: string;
  validate?: (value: string) => boolean;
}

export function StockStatsTextFilter({
  label,
  value = [],
  onChange,
  validate,
}: StockStatsTextFilterProps) {
  const normalizedValue = useMemo(() => {
    return lodash.isArray(value) ? value : [value];
  }, [value]);

  const [open, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [content, setContent] = useState<string>(normalizedValue.join('\n'));

  useEffect(() => {
    setContent(normalizedValue.join('\n'));
  }, [normalizedValue]);

  return (
    <Drawer
      className="!w-fit"
      end
      onClickOverlay={() => {
        setOpen(false);
        setContent(normalizedValue.join('\n'));
      }}
      open={open}
      side={
        <div className="flex flex-col h-full bg-white p-4 w-96  text-[14px]">
          <div className="flex-none font-semibold">{`筛选: ${label}`}</div>
          <div className="flex-grow overflow-y-scroll">
            <UploadableTextarea
              label={label}
              onChange={(val) => {
                setContent(val.join('\n'));
              }}
              onError={(has: boolean) => {
                setHasError(has);
              }}
              validate={validate}
              value={content}
            />
          </div>

          <div className="flex justify-end gap-4 flex-none text-[16px]">
            <Button
              color="primary"
              disabled={hasError || !lodash.trim(content)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onChange) {
                  onChange(content.split('\n'));
                }
                setOpen(false);
              }}
              size="sm"
            >
              确定
            </Button>
            <Button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                setContent(normalizedValue.join('\n'));
              }}
              size="sm"
            >
              取消
            </Button>
          </div>
        </div>
      }
      sideClassName="z-[50]"
    >
      <div
        className={cn(
          'py-2 px-4 h-10 text-[14px] rounded-lg whitespace-nowrap cursor-pointer flex flex-nowrap justify-between items-center gap-2',
          {
            'bg-[#2962FF26]': normalizedValue.length > 0,
            'bg-[#0000000D]': normalizedValue.length === 0,
          },
        )}
      >
        <div
          className="flex justify-between items-center gap-2 flex-nowrap"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
        >
          <div>{label}</div>
          {normalizedValue.length > 0 && (
            <Badge color="primary">{normalizedValue.length}</Badge>
          )}
        </div>
        {normalizedValue.length > 0 && (
          <Button
            color="ghost"
            onClick={() => {
              onChange?.([]);
              setContent('');
            }}
            shape="circle"
            size="xs"
          >
            <XIcon className="text-secondary" size={24} />
          </Button>
        )}
      </div>
    </Drawer>
  );
}
