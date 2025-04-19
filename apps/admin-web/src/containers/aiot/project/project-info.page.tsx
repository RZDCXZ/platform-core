import { Project } from '@haivivi/aiot-sdk-ts';
import { PalUser } from '@haivivi/pal-sdk-ts';
import { Card, Descriptions } from 'antd';
import { isEmpty } from 'lodash';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { useUser, useUserListByIds } from 'src/features/admin-user';
import { safeJSONParse } from 'src/lib/lang/string';
import { ymdhms } from 'src/lib/lang/time';

interface OutletContextData {
  project: Project;
}

const ProjectInfoPage: React.FC = () => {
  const { project } = useOutletContext<OutletContextData>();
  const [{ result: owner = {} as PalUser }] = useUser(project?.owner);
  const [{ result: collaborators = [] }] = useUserListByIds(project?.collaborators || []);

  const data = JSON.stringify(safeJSONParse(project.data) || project.data, null, 2);

  return (
    <PageBox>
      <Card>
        <InfoDescriptions column={1}>
          {project && (
            <>
              <Descriptions.Item label="项目 ID">{project.id}</Descriptions.Item>
              <Descriptions.Item label="key">{project.key}</Descriptions.Item>
              <Descriptions.Item label="短 ID">{project.shortId}</Descriptions.Item>
              <Descriptions.Item className="multi-line-text" label="描述">
                {project.desc || '--'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {project.createAt ? ymdhms(project.createAt) : '--'}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {project.updateAt ? ymdhms(project.updateAt) : '--'}
              </Descriptions.Item>
              <Descriptions.Item label="创建者">{owner?.username || project.owner}</Descriptions.Item>
              <Descriptions.Item label="协作者">
                {!isEmpty(collaborators) ? collaborators.map((user) => user?.username).join('；') : '--'}
              </Descriptions.Item>
              <Descriptions.Item label="data">
                {data ? <pre style={{ whiteSpace: 'pre-wrap' }}>{data}</pre> : '--'}
              </Descriptions.Item>
            </>
          )}
        </InfoDescriptions>
      </Card>

      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default ProjectInfoPage;
