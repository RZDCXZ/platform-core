import { EyeOutlined } from '@ant-design/icons';
import Rive from '@rive-app/react-canvas';
import { Image, Modal } from 'antd';
import React, { useState } from 'react';

import { AudioPlayerModal } from 'src/components/audio-player-modal';
import { getFileThumbUrl } from 'src/lib/file/file-thumb';

interface AssetContentProps {
  file: {
    url: string;
    type: string;
  };
  preview: boolean;
  thumbnailFit?: 'contain' | 'cover'; // 适应方式
}

export const AssetContent: React.FC<AssetContentProps> = ({ file, preview, thumbnailFit = 'cover' }) => {
  const [previewImageVisible, setPreviewImageVisible] = useState(false);
  const [previewAudioVisible, setPreviewAudioVisible] = useState(false);
  const [previewVideoVisible, setPreviewVideoVisible] = useState(false);
  const [previewRiveVisible, setPreviewRiveVisible] = useState(false);

  const isRiveFile =
    file.type === 'application/octet-stream' &&
    (file.url?.endsWith('.riv') || file.url?.toLowerCase().includes('rive'));

  const handlePreview = () => {
    if (file.type.startsWith('audio/')) {
      setPreviewAudioVisible(true);
    } else if (
      file.type.startsWith('image/') ||
      file.type.includes('png') ||
      file.type.includes('jpg') ||
      file.type.includes('jpeg') ||
      file.type.includes('gif')
    ) {
      setPreviewImageVisible(true);
    } else if (file.type.startsWith('video/')) {
      // 新增视频类型检查
      setPreviewVideoVisible(true);
    } else if (isRiveFile) {
      setPreviewRiveVisible(true);
    }
  };

  const imageRender = () => {
    if (previewAudioVisible) {
      return <AudioPlayerModal url={file.url} onClose={() => setPreviewAudioVisible(false)} />;
    } else if (previewImageVisible) {
      return (
        <Modal open={previewImageVisible} footer={null} onCancel={() => setPreviewImageVisible(false)}>
          <img alt="example" style={{ width: '100%' }} src={file.url} />
        </Modal>
      );
    } else if (previewVideoVisible) {
      // 新增视频预览逻辑
      return (
        <Modal open={previewVideoVisible} footer={null} onCancel={() => setPreviewVideoVisible(false)} destroyOnClose>
          <video controls style={{ width: '100%' }} autoPlay>
            <source src={file.url} type={file.type} />
          </video>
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
    } else {
      return null;
    }
  };

  const renderPreview = () => {
    return {
      destroyOnClose: true,
      visible: previewImageVisible || previewAudioVisible || previewVideoVisible || previewRiveVisible,
      imageRender,
      onVisibleChange: (visible: boolean) => {
        if (!visible) {
          setPreviewImageVisible(false);
          setPreviewAudioVisible(false);
          setPreviewVideoVisible(false);
          setPreviewRiveVisible(false);
        }
      },
    };
  };

  return (
    <>
      {isRiveFile ? (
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

          {imageRender()}
        </div>
      ) : (
        <Image
          width={preview ? 100 : 30}
          height={preview ? 100 : 30}
          className={thumbnailFit === 'contain' ? 'fit-contain' : 'fit-cover'}
          preview={preview ? renderPreview() : false}
          src={getFileThumbUrl(file)}
          onClick={handlePreview}
        />
      )}
    </>
  );
};
