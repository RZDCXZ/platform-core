import { UploadOutlined } from '@ant-design/icons';
import { Button, Input, message, Upload } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';

interface DrawerContentProps {
  label: string;
  value?: string | string[];
  onChange?: (value: string[]) => void;
  validate?: (value: string) => boolean;
  onError?: (hasError: boolean) => void;
}

export const UploadableTextarea: React.FC<DrawerContentProps> = ({ label, value, onChange, validate, onError }) => {
  // State variable to manage content
  const [content, setContent] = useState<string>(Array.isArray(value) ? value.join('\n') : value || '');

  // Update content when value prop changes
  useEffect(() => {
    setContent(Array.isArray(value) ? value.join('\n') : value || '');
  }, [value]);

  const [validContent, invalidContent] = useMemo(() => {
    if (!content) {
      return [[], []];
    }

    return content
      .split('\n')
      .filter((item) => item.trim() !== '') // 过滤掉空白行
      .reduce(
        (acc, item) => {
          if (validate && !validate(item)) {
            acc[1].push(item); // 不符合验证规则的项
          } else {
            acc[0].push(item); // 符合验证规则的项
          }
          return acc;
        },
        [[], []] as [string[], string[]]
      );
  }, [content, validate]);

  useEffect(() => {
    onError?.(invalidContent.length > 0);
  }, [invalidContent]);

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
    const workbook = XLSX.read(fileData, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    return data
      .filter((row: any) => Object.values(row)[0] !== undefined && Object.values(row)[0] !== null)
      .map((row: any) => String(Object.values(row)[0]));
  };

  const customRequest = async (options: any) => {
    const { file } = options;
    if (file.size === 0) {
      message.error('上传的文件为空');
      return;
    }
    const fileData = await readFile(file);
    const rows = readXlsx(fileData);

    // Merge with existing content and remove duplicates
    setContent((prevContent) => {
      const existingValue = prevContent ? prevContent.split('\n').filter((line) => line.trim() !== '') : [];
      const newValueArray = Array.from(new Set([...existingValue, ...rows]));
      const newContent = newValueArray.join('\n');

      // Call onChange with the new merged array
      onChange?.(newValueArray);

      return newContent;
    });
  };

  // When the user modifies the textarea, update the state and call onChange
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    const newValue = Array.from(new Set(newContent.split('\n').filter((line) => line.trim() !== '')));
    setContent(newContent);
    onChange?.(newValue);
  };

  return (
    <>
      <p>
        {label} : 已输入 {validContent.length + invalidContent.length} 个条件
      </p>
      <Input.TextArea
        value={content} // Use the state variable for the textarea content
        onChange={handleInputChange} // Update content and call onChange when modified
        autoSize={{ minRows: 10 }}
      />
      {invalidContent.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <span style={{ color: 'red', fontSize: '12px' }}>{label}格式错误,请检查后重新输入 :</span>
          {invalidContent.map((item, index) => (
            <p style={{ color: 'red', fontSize: '12px', margin: '5px 0' }} key={index}>
              {item}
            </p>
          ))}
        </div>
      )}
      <div style={{ marginTop: 10 }}>
        <Upload multiple accept=".xlsx, .xls" customRequest={customRequest} showUploadList={false}>
          <Button style={{ marginRight: 12 }}>
            <UploadOutlined />
            上传文件
          </Button>
          <span style={{ fontSize: '12px', color: '#ababab' }}>支持excel文件,每行一个{label}</span>
        </Upload>
      </div>
    </>
  );
};
