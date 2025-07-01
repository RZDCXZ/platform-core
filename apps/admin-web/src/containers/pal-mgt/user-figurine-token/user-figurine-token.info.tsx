import { Card, Descriptions, Spin } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { MediaAssetsDisplay } from 'src/components/uploader';
import { UserProvider } from 'src/features/pal-user';
import { ymdhms } from 'src/lib/lang/time';

import { OutletContextData } from './type';

const UserFigurineTokenInfoPage: React.FC = () => {
  const { userFigurineToken } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="潮玩昵称">{userFigurineToken?.nickname ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="UFT 状态">{userFigurineToken?.state ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="小塑像 ID">
            {userFigurineToken?.figurine ? (
              <Link to={`/pal/setting/characters/figurines/${userFigurineToken?.figurine?.id}/info`}>
                {userFigurineToken?.figurine?.id ?? '--'}
              </Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="小塑像形象">
            <MediaAssetsDisplay assets={userFigurineToken?.figurine?.figure} />
          </Descriptions.Item>
          <Descriptions.Item label="小塑像封面">
            <MediaAssetsDisplay assets={userFigurineToken?.figurine?.cover} />
          </Descriptions.Item>
          <Descriptions.Item label="小塑像头像">
            <MediaAssetsDisplay assets={userFigurineToken?.figurine?.avatar} />
          </Descriptions.Item>
          <Descriptions.Item label="角色名称">
            {userFigurineToken?.figurine?.character ? (
              <Link to={`/pal/setting/characters/characters/${userFigurineToken?.figurine?.character?.id}/info`}>
                {userFigurineToken?.figurine?.character?.name ?? '--'}
              </Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="角色头像">
            <MediaAssetsDisplay assets={userFigurineToken?.figurine?.character?.mediaAssets?.avatar} />
          </Descriptions.Item>
          <Descriptions.Item label="所属用户">
            {userFigurineToken?.owner ? (
              <UserProvider id={userFigurineToken?.owner}>
                {({ result, loading }) => (
                  <Spin spinning={loading}>
                    {result ? (
                      <Link to={`/pal/users/${result.id}/info`}>
                        {[result.nickname, result.phone, result.email, result.username, result.id?.slice(-6)].find(
                          Boolean
                        )}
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
          <Descriptions.Item label="转移目标用户">
            {userFigurineToken?.transferringTo ? (
              <UserProvider id={userFigurineToken?.transferringTo}>
                {({ result, loading }) => (
                  <Spin spinning={loading}>
                    {result ? (
                      <Link to={`/pal/users/${result.id}/info`}>
                        {[result.nickname, result.phone, result.email, result.username, result.id?.slice(-6)].find(
                          Boolean
                        )}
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
          <Descriptions.Item label="获得时间">{ymdhms(userFigurineToken?.obtainAt) || '--'}</Descriptions.Item>
          <Descriptions.Item label="此后可转移">
            {ymdhms(userFigurineToken?.transferUnlockAt) || '--'}
          </Descriptions.Item>
          <Descriptions.Item label="开始转移时间">
            {ymdhms(userFigurineToken?.startTransferAt) || '--'}
          </Descriptions.Item>
          <Descriptions.Item label="此后可取消转移">
            {ymdhms(userFigurineToken?.withdrawableAfter) || '--'}
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            {userFigurineToken.createBy ? (
              <Link to={`/organization/user/${userFigurineToken.createBy}/info`}>{userFigurineToken.createBy}</Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="更新人">
            {userFigurineToken.updateBy ? (
              <Link to={`/organization/user/${userFigurineToken.updateBy}/info`}>{userFigurineToken.updateBy}</Link>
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

export default UserFigurineTokenInfoPage;
