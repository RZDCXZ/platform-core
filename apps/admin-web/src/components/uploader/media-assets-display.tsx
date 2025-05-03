import { MediaAssets } from '@haivivi/pal-sdk-ts';
import React from 'react';

import { AssetDisplay } from './asset-display';

interface MediaAssetsDisplayProps {
  assets?: MediaAssets; // 媒体资源对象
}

export const MediaAssetsDisplay: React.FC<MediaAssetsDisplayProps> = ({ assets }) => {
  const supportedTypes = ['image', 'gif', 'riv', 'mp4']; // 支持的媒体类型

  return (
    <div>
      {assets ? (
        <div style={{ display: 'flex', gap: 10 }}>
          {supportedTypes.map((type) => {
            const asset = assets[type];
            return asset ? (
              <AssetDisplay key={type} file={{ type: asset.mimeType, url: asset.url }} preview={true} />
            ) : null;
          })}
        </div>
      ) : (
        <div>无</div>
      )}
    </div>
  );
};
