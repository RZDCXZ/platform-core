import { InboxOutlined, PlusOutlined, UploadOutlined } from "@ant-design/icons";
import { UploadFile as PalUploadFile } from "@haivivi/pal-sdk-ts";
import { Button, Form, message, Modal, Upload } from "antd";
import type { RcFile, UploadProps } from "antd/es/upload";
import type { UploadFile, UploadListType } from "antd/es/upload/interface";
import { isArray, isEqual } from "lodash";
import { ReactNode, useEffect, useId, useRef, useState } from "react";

import { tusUploadFile } from "src/services/tus-upload";

type AcceptableFileType = "image" | "video" | "file";
type FileOption = {
  type: AcceptableFileType;
  accept: string[];
  maxSize?: number; //单位：M
  button: ReactNode;
  listType: UploadListType;
};

const fileOptions: FileOption[] = [
  {
    type: "image",
    accept: [".png", ".jpg", ".jpeg", ".gif", ".webp"],
    button: (
      <div>
        <PlusOutlined />
        <div style={{ marginTop: 8 }}>上传</div>
      </div>
    ),
    listType: "picture-card",
  },
  {
    type: "video",
    accept: [".mp4"],
    button: <Button icon={<UploadOutlined />}>上传文件</Button>,
    listType: "text",
  },
  {
    type: "file",
    accept: [],
    button: <Button icon={<UploadOutlined />}>上传文件</Button>,
    listType: "text",
  },
];

const getBase64 = (file: RcFile): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

interface UploaderProp {
  onChange?: (value: PalUploadFile[] | PalUploadFile | string | string[]) => void;
  onError?: (error: string) => void;
  value?: PalUploadFile[] | PalUploadFile | string | string[];
  maxFiles?: number;
  onlyUrl?: boolean;
  dir?: string;
  fileType?: AcceptableFileType;
  dragger?: boolean;
  style?: React.CSSProperties;
  listType?: UploadListType;
  multiple?: boolean;
  maxSize?: number; // 单位：M，可选的文件大小限制
  maxTotalSize?: number; // 单位：M，可选的总文件大小限制
  formatter?: (file: UploadFile) => any; // 自定义格式化函数
  parser?: (value: any) => PalUploadFile; // 自定义解析函数，将外部格式转换为内部格式
  name?: string | number | (string | number)[];
}

export function CommonUploader({
  maxFiles = 8,
  onChange,
  onError,
  value,
  onlyUrl = true,
  dir,
  fileType = "image",
  dragger = false,
  style,
  listType,
  multiple = false,
  maxSize,
  maxTotalSize,
  formatter,
  parser,
  name = "",
}: UploaderProp) {
  const uniqueValue = useRef(useId());

  if (
    value &&
    value !== uniqueValue.current &&
    ((maxFiles === 1 && isArray(value)) || (maxFiles > 1 && !isArray(value)))
  ) {
    throw new Error("请传递正确的maxFiles和value！");
  }

  const [internalFileList, setInternalFileList] = useState<UploadFile[]>([]);
  const internalValue = useRef(value);
  const formItemName = useRef(name);
  const retries = useRef(0);
  const maxRetries = 3;
  const form = Form.useFormInstance();
  const isUploading = useRef(false);
  const resultFormatter = formatter ?? (onlyUrl ? (file) => file.url : (file) => ({ name: file.name, url: file.url }));
  const resultParser =
    parser ??
    ((file) => {
      if (typeof file === "string") {
        return { name: file, url: file };
      }
      return { name: file.name, url: file.url };
    });

  useEffect(() => {
    if (value) {
      const newFileList = (isArray(value) ? value : [value]).map(
        (file, i) =>
          ({
            uid: i.toString(),
            status: "done",
            ...resultParser(file),
          }) as UploadFile
      );
      setInternalFileList(newFileList);
    } else {
      setInternalFileList([]);
    }

    if (form && !formItemName.current) {
      const formData = form.getFieldsValue();
      const filteredKeys = Object.keys(formData).filter((key) => formData[key] === value);
      if (filteredKeys.length === 1) {
        formItemName.current = filteredKeys[0];
      } else {
        onChange(uniqueValue.current);
      }
    }
  }, []);

  useEffect(() => {
    if (!form) {
      return;
    }
    if (value === uniqueValue.current) {
      const formData = form.getFieldsValue();
      const filteredKeys = Object.keys(formData).filter((key) => formData[key] === uniqueValue.current);
      if (filteredKeys.length === 1) {
        formItemName.current = filteredKeys[0];
        form.setFieldValue(formItemName.current, internalValue.current);
      } else if (retries.current < maxRetries) {
        retries.current++;
        uniqueValue.current += Math.round(Math.random() * 1000);
        onChange(uniqueValue.current);
      } else if (retries.current >= maxRetries && value !== internalValue.current) {
        onChange(internalValue.current);
      }
    }
  }, [value]);

  const setFieldError = (errors: string[]) => {
    if (errors.length) {
      onError?.(errors[0]);
    }

    if (!formItemName.current) {
      return false;
    }

    return form.setFields([
      {
        name: formItemName.current,
        errors: errors,
      },
    ]);
  };

  const fileOption = fileOptions.find((item) => item.type === fileType);

  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");
  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as RcFile);
    }

    setPreviewImage(file.url || (file.preview as string));
    setPreviewVisible(true);
    setPreviewTitle(file.name || file.url!.substring(file.url!.lastIndexOf("/") + 1));
  };
  const handleCancelPreview = () => setPreviewVisible(false);

  const beforeUpload = (file: RcFile) => {
    let isAcceptable = true;

    // 检查单个文件大小限制
    if (maxSize !== undefined) {
      const isAcceptableSize = file.size / 1024 / 1024 < maxSize;
      if (!isAcceptableSize) {
        isAcceptable = false;
        message.error(`文件大小不能超过${maxSize}MB！`);
      }
    }

    // 检查总文件大小限制
    if (maxTotalSize !== undefined && isAcceptable) {
      const currentTotalSize = internalFileList
        .filter((existingFile) => existingFile.status === "done")
        .reduce((total, existingFile) => {
          return total + (existingFile.size || 0);
        }, 0);

      const newTotalSize = currentTotalSize + file.size;
      const newTotalSizeMB = newTotalSize / 1024 / 1024;

      if (newTotalSizeMB > maxTotalSize) {
        isAcceptable = false;
        message.error(`总文件大小不能超过${maxTotalSize}MB！`);
      }
    }

    return isAcceptable ? true : Upload.LIST_IGNORE; // 文件不符合要求时，不需要在文件列表中展示
  };

  const customRequest = async (options: any) => {
    const { file, onSuccess, onError, onProgress } = options;

    try {
      const result = await tusUploadFile({
        file,
        dir,
        onProgress: (bytesUploaded, bytesTotal) => {
          onProgress({ percent: Math.round((bytesUploaded / bytesTotal) * 100) });
        },
      });

      if (result?.url) {
        file.url = result.url;
        onSuccess(result, file);
      } else {
        onError("上传失败");
      }
    } catch (e) {
      onError("上传失败");
    }
  };

  const handleChange: UploadProps["onChange"] = ({ fileList: newFileList }) => {
    setInternalFileList(newFileList);

    const uploading = newFileList.some((file) => file.status === "uploading");
    const error = newFileList.find((file) => file.status === "error")?.error;

    if (isUploading.current !== uploading) {
      isUploading.current = uploading;
      if (!uploading && error && !newFileList.some((file) => file.status === "done")) {
        setFieldError([error]);
      }
    }

    if (uploading) {
      setFieldError([]);
    } else if (!error) {
      setFieldError([]);
    }

    const successFileList = newFileList.filter((file) => file.status === "done");
    const newValue = successFileList.map((file) => file.url);
    if (isEqual(internalValue.current || [], newValue)) {
      return;
    }
    internalValue.current = newValue;

    const files = successFileList.map((file) => resultFormatter(file));
    return onChange(maxFiles <= 1 ? files[files.length - 1] : files);
  };

  const showUploadButton: boolean = internalFileList.length < maxFiles;
  const uploadButton = () => {
    const acceptText = fileOption.accept.length ? fileOption.accept.join(", ") : ".rar, .zip, .doc, .docx, .pdf, .jpg";
    if (dragger) {
      return (
        <>
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或将文件拖拽到这里上传</p>
          <p className="ant-upload-hint">支持扩展名：{acceptText}</p>
        </>
      );
    }
    return fileOption.button;
  };

  const UploadContainer = dragger ? Upload.Dragger : Upload;
  return (
    <>
      <UploadContainer
        listType={listType || fileOption.listType}
        fileList={internalFileList}
        onPreview={fileOption.type === "image" ? handlePreview : undefined}
        onChange={handleChange}
        beforeUpload={beforeUpload}
        customRequest={customRequest}
        accept={fileOption.accept.join(",")}
        multiple={multiple}
        style={style}
      >
        {showUploadButton ? uploadButton() : null}
      </UploadContainer>
      <Modal open={previewVisible} title={previewTitle} footer={null} onCancel={handleCancelPreview}>
        <img alt="example" style={{ width: "100%" }} src={previewImage} />
      </Modal>
    </>
  );
}
