import { EyeOutlined } from '@ant-design/icons';
import Rive from '@rive-app/react-canvas';
import { Image, Modal } from 'antd';
import React, { useState } from 'react';

import { AudioPlayerModal } from 'src/components/audio-player-modal';
import { getFileThumbUrl, getFileType } from 'src/lib/file/file-thumb';

interface AssetDisplayProps {
  file: {
    url: string;
    type?: string; // type 可选，可能为空
  };
  preview: boolean;
  thumbnailFit?: 'contain' | 'cover'; // 适应方式
}

export const AssetDisplay: React.FC<AssetDisplayProps> = ({ file, preview, thumbnailFit = 'cover' }) => {
  const [previewImageVisible, setPreviewImageVisible] = useState(false);
  const [previewAudioVisible, setPreviewAudioVisible] = useState(false);
  const [previewVideoVisible, setPreviewVideoVisible] = useState(false);
  const [previewRiveVisible, setPreviewRiveVisible] = useState(false);

  const fileType = getFileType({ file });

  console.log('fileType', fileType);
  console.log('file', file);

  const handlePreview = () => {
    switch (fileType) {
      case 'audio':
        setPreviewAudioVisible(true);
        break;
      case 'image':
        setPreviewImageVisible(true);
        break;
      case 'video':
        setPreviewVideoVisible(true);
        break;
      case 'rive':
        setPreviewRiveVisible(true);
        break;
      default:
        break;
    }
  };

  const renderPreviewModal = () => {
    if (previewAudioVisible) {
      return <AudioPlayerModal url={file.url} onClose={() => setPreviewAudioVisible(false)} />;
    } else if (previewImageVisible) {
      return (
        <Modal open={previewImageVisible} footer={null} onCancel={() => setPreviewImageVisible(false)}>
          <img alt="example" style={{ width: '100%' }} src={file.url} />
        </Modal>
      );
    } else if (previewVideoVisible) {
      return (
        <Modal open={previewVideoVisible} footer={null} onCancel={() => setPreviewVideoVisible(false)} destroyOnClose>
          <video controls style={{ width: '100%' }} src={file.url} autoPlay />
        </Modal>
      );
    } else if (previewRiveVisible) {
      return (
        <Modal
          open={previewRiveVisible}
          footer={null}
          onCancel={() => setPreviewRiveVisible(false)}
          width={800}
          destroyOnClose
        >
          <div style={{ height: '500px' }}>
            <Rive src={file.url} />
          </div>
        </Modal>
      );
    }
    return null;
  };

  return (
    <>
      {fileType === 'rive' ? (
        <div
          style={{
            width: preview ? 100 : 30,
            height: preview ? 100 : 30,
            position: 'relative',
            cursor: 'pointer',
            overflow: 'hidden',
          }}
        >
          <Rive src={file.url} />
          {/* 预览蒙版 */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
              transition: 'opacity 0.3s',
            }}
            className="preview-mask"
            onClick={handlePreview}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0';
            }}
          >
            <EyeOutlined style={{ fontSize: '14px', color: 'white' }} />
            <span style={{ fontSize: '14px', color: 'white', marginLeft: '4px' }}>预览</span>
          </div>

          {renderPreviewModal()}
        </div>
      ) : (
        <Image
          width={preview ? 100 : 30}
          height={preview ? 100 : 30}
          className={thumbnailFit === 'contain' ? 'fit-contain' : 'fit-cover'}
          preview={
            preview
              ? {
                  destroyOnClose: true,
                  visible: previewImageVisible || previewAudioVisible || previewVideoVisible || previewRiveVisible,
                  imageRender: renderPreviewModal,
                  onVisibleChange: (visible: boolean) => {
                    if (!visible) {
                      setPreviewImageVisible(false);
                      setPreviewAudioVisible(false);
                      setPreviewVideoVisible(false);
                      setPreviewRiveVisible(false);
                    }
                  },
                }
              : false
          }
          src={getFileThumbUrl(file)}
          onClick={handlePreview}
        />
      )}
    </>
  );
};
