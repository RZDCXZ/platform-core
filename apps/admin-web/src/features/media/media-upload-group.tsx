import { Form, FormInstance, message } from 'antd';

import { MultiSourceUploader, MultiSourceUploadFile } from 'src/components/uploader';

const MediaUploaderGroup = ({
  label,
  fieldName,
  mediaAssetsKey,
  form,
  mediaAssets,
}: {
  label: string;
  fieldName: string[];
  mediaAssetsKey: string;
  form: FormInstance<any>;
  mediaAssets: any;
}) => (
  <Form.Item label={label}>
    <div style={{ display: 'flex' }}>
      {['image', 'gif', 'riv', 'mp4'].map((type) => (
        <Form.Item key={type} name={[...fieldName, type, 'url']}>
          <MultiSourceUploader
            onlyUrl={false}
            onError={(error) => {
              message.warning(error);
            }}
            onChange={(newValue: MultiSourceUploadFile | MultiSourceUploadFile[]) => {
              // 处理删除操作
              if (!newValue || (Array.isArray(newValue) && newValue.length === 0)) {
                // 当文件被删除时，清除 url 和 mimeType 字段
                const currentValues = form.getFieldValue('mediaAssets') || {};
                const currentTypeValues = currentValues[mediaAssetsKey] || {};

                // 创建一个新的对象，确保不会修改原始对象
                const updatedTypeValues = { ...currentTypeValues };
                updatedTypeValues[type] = { url: undefined, mimeType: undefined };

                form.setFieldsValue({
                  mediaAssets: {
                    ...currentValues,
                    [mediaAssetsKey]: updatedTypeValues,
                  },
                });
                return;
              }

              // 处理上传操作
              const fileValue = Array.isArray(newValue) ? newValue[0] : newValue;
              if (!fileValue) return;

              form.setFieldsValue({
                mediaAssets: {
                  [mediaAssetsKey]: {
                    ...mediaAssets?.[mediaAssetsKey],
                    [type]: { url: fileValue.url, mimeType: fileValue.type },
                  },
                },
              });
            }}
            dir="resource"
            maxFiles={1}
            accept={
              type === 'image'
                ? ['.png', '.jpg', '.jpeg', '.PNG', '.JPG', '.JPEG']
                : type === 'gif'
                  ? ['.gif', '.GIF']
                  : type === 'riv'
                    ? ['.riv', '.RIV']
                    : type === 'mp4'
                      ? ['.mp4', '.avi', '.mov', '.MOV', '.webm', '.MP4', '.AVI', '.WEBM']
                      : undefined
            }
            uploadButtonText={type === 'mp4' ? '视频' : type.toUpperCase()}
          />
        </Form.Item>
      ))}
    </div>
  </Form.Item>
);

export default MediaUploaderGroup;
