import { Card, Descriptions, Spin } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { MediaAssetsDisplay } from 'src/components/uploader';
import { UserProvider } from 'src/features/pal-user';
import { getPhoneNumber } from 'src/features/phone';
import { ymdhms } from 'src/lib/lang/time';

import { OutletContextData } from './type';

const FigurineCardInfoPage: React.FC = () => {
  const { figurineCard } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="小塑像 ID">
            {figurineCard.figurine ? (
              <Link to={`/pal/setting/characters/figurines/${figurineCard.figurine?.id}/info`}>
                {figurineCard.figurine?.id ?? '--'}
              </Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="小塑像形象">
            <MediaAssetsDisplay assets={figurineCard?.figurine?.figure} />
          </Descriptions.Item>
          <Descriptions.Item label="小塑像封面">
            <MediaAssetsDisplay assets={figurineCard?.figurine?.cover} />
          </Descriptions.Item>
          <Descriptions.Item label="小塑像头像">
            <MediaAssetsDisplay assets={figurineCard?.figurine?.avatar} />
          </Descriptions.Item>

          <Descriptions.Item label="角色名称">
            {figurineCard?.figurine?.character ? (
              <Link to={`/pal/setting/characters/characters/${figurineCard?.figurine?.character?.id}/info`}>
                {figurineCard?.figurine?.character?.name ?? '--'}
              </Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="角色头像">
            <MediaAssetsDisplay assets={figurineCard?.figurine?.character?.mediaAssets?.avatar} />
          </Descriptions.Item>
          <Descriptions.Item label="UFT ID">
            {figurineCard?.uftId ? (
              <Link to={`/pal/toys/user-figurine-tokens/${figurineCard.uftId}/info`}>{figurineCard.uftId}</Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="兑换用户">
            {figurineCard?.useBy ? (
              <UserProvider id={figurineCard.useBy}>
                {({ result, loading }) => (
                  <Spin spinning={loading}>
                    {result ? (
                      <Link to={`/pal/users/${result.id}/info`}>
                        {getPhoneNumber({
                          dialingPrefix: result?.dialingPrefix,
                          phone: result?.phone,
                          defaultValue: '',
                        }) ||
                          result?.email ||
                          result?.username ||
                          result?.id?.slice(-6)}
                      </Link>
                    ) : (
                      <>--</>
                    )}
                  </Spin>
                )}
              </UserProvider>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="兑换时间">{ymdhms(figurineCard?.useAt) || '--'}</Descriptions.Item>
          <Descriptions.Item label="创建人">
            {figurineCard.createBy ? (
              <Link to={`/organization/user/${figurineCard.createBy}/info`}>{figurineCard.createBy}</Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="更新人">
            {figurineCard.updateBy ? (
              <Link to={`/organization/user/${figurineCard.updateBy}/info`}>{figurineCard.updateBy}</Link>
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

export default FigurineCardInfoPage;
