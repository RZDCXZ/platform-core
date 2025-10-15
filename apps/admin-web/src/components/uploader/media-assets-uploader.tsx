import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Form, FormInstance, message } from 'antd';

import { MultiSourceUploader, MultiSourceUploadFile } from 'src/components/uploader';

interface MediaAssetsUploaderProps {
  label: string;
  fieldName: string[];
  form: FormInstance<any>;
  dir?: string;
}

// 文件类型配置
const fileTypeConfig = {
  image: {
    accept: ['.png', '.jpg', '.jpeg', '.PNG', '.JPG', '.JPEG'],
    uploadButtonText: '图片',
  },
  gif: {
    accept: ['.gif', '.GIF'],
    uploadButtonText: 'GIF',
  },
  riv: {
    accept: ['.riv', '.RIV'],
    uploadButtonText: 'RIV',
  },
  mp4: {
    accept: ['.mp4', '.avi', '.mov', '.MOV', '.webm', '.MP4', '.AVI', '.WEBM'],
    uploadButtonText: '视频',
  },
};

export const MediaAssetsUploader: React.FC<MediaAssetsUploaderProps> = ({ label, fieldName, form, dir }) => {
  // 通用的上传处理逻辑
  const handleUploadChange = (field: string[], newValue: MultiSourceUploadFile) => {
    if (!newValue) {
      // 删除操作
      form.setFieldValue(field, undefined);
    } else {
      // 上传操作
      form.setFieldValue(field, {
        url: newValue.url,
        mimeType: newValue.type || newValue.mimeType,
        settings: newValue.settings,
      });
    }
  };

  return (
    <Form.Item label={label}>
      <div style={{ display: 'flex', gap: '16px' }}>
        {Object.entries(fileTypeConfig).map(([type, config]) => (
          <Form.Item key={type} name={[...fieldName, type]}>
            <MultiSourceUploader
              onlyUrl={false}
              onError={(error) => message.warning(error)}
              onChange={(newValue) => {
                if (typeof newValue !== 'string' && !Array.isArray(newValue)) {
                  handleUploadChange([...fieldName, type], newValue);
                }
              }}
              dir={dir || uploadPaths.common.resource}
              maxFiles={1}
              accept={config.accept}
              uploadButtonText={config.uploadButtonText}
            />
          </Form.Item>
        ))}
      </div>
    </Form.Item>
  );
};
