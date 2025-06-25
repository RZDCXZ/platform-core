import {
  DatabaseOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FileExclamationOutlined,
  LinkOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { UploadFile as PalUploadFile } from '@haivivi/pal-sdk-ts';
import Rive from '@rive-app/react-canvas';
import { Button, Dropdown, Form, Input, MenuProps, message, Modal, Select, Spin, Upload } from 'antd';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile, UploadListType } from 'antd/es/upload/interface';
import { debounce, isArray, isEqual } from 'lodash';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { styled } from 'styled-components';

import { AudioPlayerModal } from 'src/components/audio-player-modal';
import { getFileThumbUrl, parseFileTypeFromUrl } from 'src/lib/file/file-thumb';
import { tusUploadFile } from 'src/services/tus-upload';

type AcceptableFileType = 'image' | 'video' | 'file' | 'audio';
type FileOption = {
  type: AcceptableFileType;
  accept: string[];
  maxSize?: number; //单位：M
};

const UploadButtonContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  cursor: default;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const UploadButtonContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const UploadButtonOverlay = styled.div`
  position: absolute;
  top: -1px;
  left: -1px;
  right: -1px;
  bottom: -1px;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;

  ${UploadButtonContainer}:hover & {
    opacity: 1;
  }
`;

const OverlayButton = styled(Button)`
  color: #fff;
  width: 100%;

  &:hover {
    color: #eee !important;
  }
`;

const UploadItemContainer = styled.div`
  position: relative;
  width: 100px;
  height: 100px;
  cursor: default;
`;

const UploadItemImage = styled.img`
  width: 100%;
  max-height: 100%;
  object-fit: contain;
`;

const UploadItemOverlay = styled.div`
  position: absolute;
  top: -1px;
  left: -1px;
  right: -1px;
  bottom: -1px;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: space-around;
  opacity: 0;
  transition: opacity 0.3s ease;

  ${UploadItemContainer}:hover & {
    opacity: 1;
  }
`;

const OverlayButtonGroup = styled.div`
  display: flex;
  align-items: center;
`;

const OverlayButtonIcon = styled(Button)`
  color: #fff;
  border: none;

  &:hover {
    color: #eee !important;
  }
`;

const RiveContainer = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
`;

export interface MultiSourceUploadFile extends PalUploadFile {
  type?: string;
  mimeType?: string;
  settings?: string;
}
const getBase64 = (file: RcFile): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

export interface MultiSourceUploaderProp<T = any> {
  onChange?: (value: MultiSourceUploadFile[] | MultiSourceUploadFile | string | string[]) => void;
  onError?: (error: string) => void;
  value?: MultiSourceUploadFile[] | MultiSourceUploadFile | string | string[];
  maxFiles?: number;
  onlyUrl?: boolean;
  dir?: string;
  fileType?: AcceptableFileType;
  dragger?: boolean;
  style?: React.CSSProperties;
  listType?: UploadListType;
  multiple?: boolean;
  assetFetch?: (keyword: string) => Promise<T[]>;
  labelKey?: keyof T;
  valueKey?: keyof T;
  urlKey?: keyof T;
  uploadButtonText?: string;
  accept?: string[];
  showInfoMenu?: boolean;
  maxSize?: number; // 单位：M，可选的文件大小限制
}

const isImageFile = (file: UploadFile) => {
  return file.type?.includes('image') || (file.url && parseFileTypeFromUrl(file.url).includes('image'));
};

const isAudioFile = (file: UploadFile) => {
  return file.type?.includes('audio') || (file.url && parseFileTypeFromUrl(file.url).includes('audio'));
};
const isVideoFile = (file: UploadFile) => {
  return file.type?.includes('video') || (file.url && parseFileTypeFromUrl(file.url).includes('video'));
};

const isRiveFile = (file: UploadFile) => {
  // 判断是否为 rive 文件 - 由于浏览器无法识别riv文件的类型导致mimeType为空，因此需要通过文件后缀名来判断
  return file.type === 'application/rive' || file.url?.endsWith('.riv');
};

export function MultiSourceUploader({
  maxFiles = 8,
  onChange,
  onError,
  value,
  onlyUrl = true,
  dir,
  fileType = 'image',
  dragger = false,
  style,
  listType,
  multiple = false,
  assetFetch,
  labelKey = 'name',
  valueKey = 'id',
  urlKey = 'content',
  uploadButtonText = '上传',
  accept,
  showInfoMenu = true,
  maxSize,
}: MultiSourceUploaderProp) {
  if (value && ((maxFiles === 1 && isArray(value)) || (maxFiles > 1 && !isArray(value)))) {
    throw new Error('请传递正确的maxFiles和value！');
  }

  const [isSelectVisible, setSelectVisible] = useState(false);
  const [fetching, setFetching] = useState(false);
  const fetchRef = useRef(0);
  const [options, setOptions] = useState<any[]>([]);
  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState('');
  const [isUrlInputVisible, setUrlInputVisible] = useState(false);
  const [url, setUrl] = useState<string>('');
  const [internalFileList, setInternalFileList] = useState<UploadFile[]>([]);
  const internalValue = useRef(value);
  const formItemName = useRef('');
  const uniqueValue = useRef(useId());
  const retries = useRef(0);
  const maxRetries = 3;
  const form = Form.useFormInstance();
  const isUploading = useRef(false);
  const [editingFile, setEditingFile] = useState<UploadFile | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [previewRiveVisible, setPreviewRiveVisible] = useState(false);
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [infoMimeType, setInfoMimeType] = useState<string>('');
  const [infoSettings, setInfoSettings] = useState<string>('');

  const fileOptions: FileOption[] = [
    {
      type: 'image',
      accept: ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    },
    {
      type: 'video',
      accept: ['.mp4'],
    },
    {
      type: 'file',
      accept: [],
    },
    {
      type: 'audio',
      accept: ['.mp3', '.wav', '.aac', '.ogg', '.wma', '.flac', '.m4a'],
    },
  ];

  useEffect(() => {
    if (value) {
      console.log('value', value);
      const newFileList = (isArray(value) ? value : [value]).map(
        (file, i) =>
          ({
            uid: i.toString(),
            name: typeof file === 'string' ? file : file.name,
            status: 'done',
            url: typeof file === 'string' ? file : file.url,
            type: typeof file === 'string' ? parseFileTypeFromUrl(file) : file.type || file.mimeType,
            settings: typeof file === 'string' ? '' : file.settings,
          }) as UploadFile
      );
      setInternalFileList(newFileList);
    } else {
      setInternalFileList([]);
    }

    if (form) {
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

  const [previewImageVisible, setPreviewImageVisible] = useState(false);
  const [previewAudioVisible, setPreviewAudioVisible] = useState(false);
  const [previewVideoVisible, setPreviewVideoVisible] = useState(false);
  const [previewFile, setPreviewFile] = useState('');
  const handlePreview = async (file: UploadFile) => {
    if (isImageFile(file)) {
      if (!file.url && !file.preview) {
        file.preview = await getBase64(file.originFileObj as RcFile);
      }
      setPreviewFile(file.url || (file.preview as string));
      setPreviewImageVisible(true);
    } else if (isAudioFile(file)) {
      setPreviewFile(file.url);
      setPreviewAudioVisible(true);
    } else if (isVideoFile(file)) {
      // 视频预览逻辑
      setPreviewFile(file.url);
      setPreviewVideoVisible(true);
    } else if (isRiveFile(file)) {
      setPreviewFile(file.url);
      setPreviewRiveVisible(true);
    }
  };

  const beforeUpload = (file: RcFile) => {
    let isAcceptable = true;

    // 只有当传入了 maxSize 参数时才进行大小限制检查
    if (maxSize !== undefined) {
      const isAcceptableSize = file.size / 1024 / 1024 < maxSize;
      if (!isAcceptableSize) {
        isAcceptable = false;
        message.error(`文件大小不能超过${maxSize}MB！`);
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
        onError('上传失败');
      }
    } catch (e) {
      onError('上传失败');
    }
  };

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    newFileList.forEach((file) => {
      if (!file.type && file.url) {
        file.type = parseFileTypeFromUrl(file.url);
      }
    });
    setInternalFileList(newFileList);

    const uploading = newFileList.some((file) => file.status === 'uploading');
    const error = newFileList.find((file) => file.status === 'error')?.error;

    if (isUploading.current !== uploading) {
      isUploading.current = uploading;
      if (!uploading && error && !newFileList.some((file) => file.status === 'done')) {
        setFieldError([error]);
      }
    }

    if (uploading) {
      setFieldError([]);
    } else if (!error) {
      setFieldError([]);
    }

    const successFileList = newFileList.filter((file) => file.status === 'done');
    const newValue = successFileList.map((file) => file.url);
    if (isEqual(internalValue.current || [], newValue)) {
      return;
    }
    internalValue.current = newValue;

    if (onlyUrl) {
      const files = successFileList.map((file) => file.url);
      return onChange(maxFiles <= 1 ? files[files.length - 1] : files);
    }

    const palUploadFiles = successFileList.map(
      (file) =>
        ({
          name: file.name,
          url: file.url,
          type: file.type,
          settings: (file as MultiSourceUploadFile).settings,
        }) as MultiSourceUploadFile
    );
    return onChange(maxFiles <= 1 ? palUploadFiles[palUploadFiles.length - 1] : palUploadFiles);
  };

  const debounceTimeout = 800;
  const handleSearch = useMemo(() => {
    const loadOptions = (value: string) => {
      setKeyword(value);
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      assetFetch(value).then((newOptions) => {
        if (fetchId !== fetchRef.current) {
          // for fetch callback order
          return;
        }

        setOptions(newOptions);
        setFetching(false);
      });
    };

    return debounce(loadOptions, debounceTimeout);
  }, [assetFetch, debounceTimeout]);

  const handleSelect = (value: string) => {
    const option = options.find((item) => item[valueKey] === value);
    if (option) {
      setSelected(option[labelKey]);
      setKeyword('');

      const newFile: UploadFile = {
        uid: editingFile ? editingFile.uid : `resource-${value}`,
        name: option[labelKey],
        status: 'done',
        url: option[urlKey],
        type: parseFileTypeFromUrl(option[urlKey]),
      };
      const updatedFileList = editingFile
        ? internalFileList.map((item) => (item.uid === editingFile.uid ? newFile : item))
        : [...internalFileList, newFile];

      setInternalFileList(updatedFileList);
      handleChange({
        fileList: updatedFileList,
        file: newFile,
      });
    }
    setEditingFile(null);
    setSelectVisible(false);
  };

  const handleUrlSubmit = () => {
    if (url) {
      const newFile: UploadFile = {
        uid: editingFile ? editingFile.uid : `url-${Date.now()}`,
        name: url,
        status: 'done',
        url: url,
        type: parseFileTypeFromUrl(url),
      };
      const updatedFileList = editingFile
        ? internalFileList.map((item) => (item.uid === editingFile.uid ? newFile : item))
        : [...internalFileList, newFile];

      setInternalFileList(updatedFileList);
      handleChange({
        fileList: updatedFileList,
        file: newFile,
      });
    }
    setUrl('');
    setEditingFile(null);
    setUrlInputVisible(false);
  };

  const handleInfoSubmit = () => {
    const newFile: UploadFile & MultiSourceUploadFile = {
      uid: editingFile.uid,
      name: editingFile.name,
      status: 'done',
      url: editingFile.url,
      type: infoMimeType,
      settings: infoSettings,
    };
    const updatedFileList = editingFile
      ? internalFileList.map((item) => (item.uid === editingFile.uid ? newFile : item))
      : [...internalFileList, newFile];

    setInternalFileList(updatedFileList);
    handleChange({
      fileList: updatedFileList,
      file: newFile,
    });
    setInfoModalVisible(false);
  };

  const handleMenuClick = (key: string, file: UploadFile) => {
    if (key === 'upload') {
      setEditingFile(file);
      uploadInputRef.current?.click();
    } else if (key === 'resource') {
      setEditingFile(file);
      setSelectVisible(true);
      handleSearch(keyword);
    } else if (key === 'url') {
      setEditingFile(file);
      setUrlInputVisible(true);
    } else if (key === 'delete') {
      const deletedFile = internalFileList.find((item) => item.uid === file.uid);
      const newFileList = internalFileList.filter((item) => item.uid !== file.uid);
      setInternalFileList(newFileList);
      handleChange({
        fileList: newFileList,
        file: deletedFile,
      });
    } else if (key === 'info') {
      setEditingFile(file);
      setInfoMimeType(file.type || '');
      setInfoSettings((file as MultiSourceUploadFile).settings || '');
      setInfoModalVisible(true);
    }
  };

  const itemRender = (
    originNode: React.ReactElement<any>,
    file: UploadFile,
    currFileList: UploadFile[],
    actions: {
      download: () => void;
      preview: () => void;
      remove: () => void;
    }
  ) => {
    if (file.status !== 'done') {
      return originNode;
    }

    const menuItems: MenuProps['items'] = [
      {
        key: 'upload',
        label: (
          <>
            <UploadOutlined style={{ marginRight: 5 }} />
            文件
          </>
        ),
      },
      {
        key: 'resource',
        label: (
          <>
            <DatabaseOutlined style={{ marginRight: 5 }} />
            资源
          </>
        ),
      },
      {
        key: 'url',
        label: (
          <>
            <LinkOutlined style={{ marginRight: 5 }} />
            URL
          </>
        ),
      },
      ...(showInfoMenu
        ? [
            {
              key: 'info',
              label: (
                <>
                  <FileExclamationOutlined style={{ marginRight: 5 }} />
                  信息
                </>
              ),
            },
          ]
        : []),
      {
        key: 'delete',
        danger: true,
        label: (
          <>
            <DeleteOutlined style={{ marginRight: 5 }} />
            删除
          </>
        ),
      },
    ];

    const menu = {
      items: assetFetch ? menuItems : menuItems.filter((item) => item.key !== 'resource'),
      onClick: ({ key }) => handleMenuClick(key, file),
    };

    return (
      <UploadItemContainer>
        {isRiveFile(file) ? (
          <RiveContainer>
            <Rive src={file.url} />
            <UploadItemOverlay>
              <OverlayButtonGroup>
                <OverlayButtonIcon icon={<EyeOutlined />} onClick={() => actions.preview()} type="link" />
              </OverlayButtonGroup>
              <OverlayButtonGroup>
                <Dropdown menu={menu} trigger={['click']}>
                  <OverlayButtonIcon icon={<EditOutlined />} type="link" />
                </Dropdown>
              </OverlayButtonGroup>
            </UploadItemOverlay>
          </RiveContainer>
        ) : (
          <>
            <UploadItemImage src={getFileThumbUrl(file)} alt={file.name} />
            <UploadItemOverlay>
              <OverlayButtonGroup>
                <OverlayButtonIcon icon={<EyeOutlined />} onClick={() => actions.preview()} type="link" />
              </OverlayButtonGroup>
              <OverlayButtonGroup>
                <Dropdown menu={menu} trigger={['click']}>
                  <OverlayButtonIcon icon={<EditOutlined />} type="link" />
                </Dropdown>
              </OverlayButtonGroup>
            </UploadItemOverlay>
          </>
        )}
      </UploadItemContainer>
    );
  };

  const showUploadButton: boolean = internalFileList.length < maxFiles;

  return (
    <>
      <Upload
        listType="picture-card"
        fileList={internalFileList}
        onPreview={handlePreview}
        onChange={handleChange}
        beforeUpload={beforeUpload}
        customRequest={customRequest}
        accept={accept?.join(',') || fileOption.accept.join(',')}
        multiple={multiple}
        style={style}
        itemRender={itemRender}
      >
        {showUploadButton ? (
          <UploadButtonContainer>
            <UploadButtonContent>
              <PlusOutlined />
              <div style={{ marginTop: 8 }}>{uploadButtonText}</div>
            </UploadButtonContent>
            <UploadButtonOverlay>
              <OverlayButton icon={<UploadOutlined />} type="link">
                文件
              </OverlayButton>
              {assetFetch && (
                <OverlayButton
                  icon={<DatabaseOutlined />}
                  type="link"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectVisible(true);
                    handleSearch(keyword);
                  }}
                >
                  资源
                </OverlayButton>
              )}
              <OverlayButton
                icon={<LinkOutlined />}
                type="link"
                onClick={(e) => {
                  e.stopPropagation();
                  setUrlInputVisible(true);
                }}
              >
                URL
              </OverlayButton>
            </UploadButtonOverlay>
          </UploadButtonContainer>
        ) : null}
      </Upload>

      <Modal open={previewImageVisible} footer={null} onCancel={() => setPreviewImageVisible(false)}>
        <img alt="example" style={{ width: '100%' }} src={previewFile} />
      </Modal>

      {previewAudioVisible && <AudioPlayerModal url={previewFile} onClose={() => setPreviewAudioVisible(false)} />}
      <Modal
        title="视频预览"
        open={previewVideoVisible}
        onCancel={() => setPreviewVideoVisible(false)}
        footer={null}
        destroyOnClose
      >
        <video controls style={{ width: '100%' }} src={previewFile} autoPlay />
      </Modal>
      <Modal
        title="Rive动画预览"
        open={previewRiveVisible}
        onCancel={() => setPreviewRiveVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <div style={{ height: '500px' }}>
          <Rive src={previewFile} />
        </div>
      </Modal>
      <Modal title="请选择资源" open={isSelectVisible} onCancel={() => setSelectVisible(false)} footer={null}>
        <Select
          value={selected}
          showSearch
          style={{ width: '100%' }}
          placeholder="搜索资源"
          onSearch={handleSearch}
          onChange={handleSelect}
          filterOption={false}
          notFoundContent={fetching ? <Spin size="small" /> : '没有找到相关内容'}
        >
          {options.map((item) => (
            <Select.Option key={item[valueKey]} value={item[valueKey]}>
              <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                {item[labelKey]}
                <img
                  src={item[urlKey]}
                  alt={item[labelKey]}
                  className="fit-contain"
                  style={{ width: 48, height: 48, marginLeft: 'auto', borderRadius: '10px' }}
                />
              </div>
            </Select.Option>
          ))}
        </Select>
      </Modal>

      <Modal
        title="请输入URL"
        open={isUrlInputVisible}
        onCancel={() => setUrlInputVisible(false)}
        onOk={handleUrlSubmit}
      >
        <Input placeholder="输入URL" value={url} onChange={(e) => setUrl(e.target.value)} />
      </Modal>

      <Modal
        title="完善该文件信息"
        open={infoModalVisible}
        onCancel={() => setInfoModalVisible(false)}
        onOk={handleInfoSubmit}
      >
        <Form layout="vertical">
          <Form.Item label="文件类型">
            <Input value={infoMimeType} onChange={(e) => setInfoMimeType(e.target.value)} />
          </Form.Item>
          <Form.Item label="settings">
            <Input value={infoSettings} onChange={(e) => setInfoSettings(e.target.value)} />
          </Form.Item>
        </Form>
      </Modal>

      <input
        type="file"
        ref={uploadInputRef}
        style={{ display: 'none' }}
        accept={accept?.join(',') || fileOption.accept.join(',')}
        onChange={async (e) => {
          const files = e.target.files;
          if (files && files.length > 0) {
            const newFile = files[0];
            const uploadingFile: UploadFile = {
              uid: editingFile.uid,
              name: newFile.name,
              status: 'uploading',
              percent: 0,
              lastModified: newFile.lastModified,
              size: newFile.size,
              type: newFile.type,
            };
            const uploadingFileList = internalFileList.map((item) =>
              item.uid === editingFile.uid ? uploadingFile : item
            );
            setInternalFileList(uploadingFileList);
            handleChange({
              fileList: uploadingFileList,
              file: uploadingFile,
            });

            try {
              const result = await tusUploadFile({
                file: newFile,
                dir,
                onProgress: (bytesUploaded, bytesTotal) => {
                  const percent = Math.round((bytesUploaded / bytesTotal) * 100);
                  const progressFile: UploadFile = {
                    uid: editingFile.uid,
                    name: newFile.name,
                    status: 'uploading',
                    percent,
                    lastModified: newFile.lastModified,
                    size: newFile.size,
                    type: newFile.type,
                  };
                  const progressFileList = internalFileList.map((item) =>
                    item.uid === editingFile.uid ? progressFile : item
                  );
                  setInternalFileList(progressFileList);
                  handleChange({
                    fileList: progressFileList,
                    file: progressFile,
                  });
                },
              });

              if (result?.url) {
                const updatedFile: UploadFile = {
                  uid: editingFile.uid,
                  name: newFile.name,
                  status: 'done',
                  url: result.url,
                  type: newFile.type,
                };
                const newFileList = internalFileList.map((item) => (item.uid === editingFile.uid ? updatedFile : item));
                setInternalFileList(newFileList);
                handleChange({
                  fileList: newFileList,
                  file: updatedFile,
                });
              } else {
                throw new Error('上传失败');
              }
            } catch (e) {
              const updatedFile: UploadFile = {
                uid: editingFile.uid,
                name: newFile.name,
                status: 'error',
                error: e.message || '上传失败',
              };
              const newFileList = internalFileList.map((item) => (item.uid === editingFile.uid ? updatedFile : item));
              setInternalFileList(newFileList);
              handleChange({
                fileList: newFileList,
                file: updatedFile,
              });
            }
          }
        }}
      />
    </>
  );
}
