import { Card, Descriptions } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { MediaAssetsDisplay } from 'src/components/uploader';

import { OutletContextData } from './type';

const FigurineInfoPage: React.FC = () => {
  const { figurine } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="小塑像名称">{figurine.name ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="小塑像形象">
            <MediaAssetsDisplay assets={figurine?.figure} />
          </Descriptions.Item>
          <Descriptions.Item label="小塑像封面">
            <MediaAssetsDisplay assets={figurine?.cover} />
          </Descriptions.Item>
          <Descriptions.Item label="小塑像头像">
            <MediaAssetsDisplay assets={figurine?.avatar} />
          </Descriptions.Item>
          <Descriptions.Item label="角色名称">
            {figurine?.character ? (
              <Link to={`/pal/setting/characters/characters/${figurine?.character?.id}/info`}>
                {figurine?.character?.name ?? '--'}
              </Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="角色头像">
            <MediaAssetsDisplay assets={figurine?.character?.mediaAssets?.avatar} />
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            {figurine.createBy ? (
              <Link to={`/organization/user/${figurine.createBy}/info`}>{figurine.createBy}</Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="更新人">
            {figurine.updateBy ? (
              <Link to={`/organization/user/${figurine.updateBy}/info`}>{figurine.updateBy}</Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default FigurineInfoPage;
