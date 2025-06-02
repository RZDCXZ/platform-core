import { MediaAssets } from '@haivivi/pal-sdk-ts';
import React from 'react';

import { AssetDisplay } from './asset-display';

interface MediaAssetsDisplayProps {
  assets?: MediaAssets; // 媒体资源对象
  showFirstOnly?: boolean; // 是否只展示优先级最高的一个
}

const priorityOrder = ['riv', 'mp4', 'gif', 'image'] as const; // 优先级顺序

export const MediaAssetsDisplay: React.FC<MediaAssetsDisplayProps> = ({ assets, showFirstOnly }) => {
  const supportedTypes = ['image', 'gif', 'riv', 'mp4']; // 支持的媒体类型
  if (showFirstOnly) {
    // 查找第一个存在的 asset
    const firstAvailableType = priorityOrder.find((type) => assets?.[type]);

    if (firstAvailableType && assets?.[firstAvailableType]) {
      const asset = assets[firstAvailableType];
      return <AssetDisplay file={{ type: asset.mimeType, url: asset.url }} preview={true} />;
    }

    return <div>无</div>;
  }

  // 正常展示所有支持的类型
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
