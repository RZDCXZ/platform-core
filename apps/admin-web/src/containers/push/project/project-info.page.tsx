import { Card, Descriptions, Image } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toPushProjectStatusText } from 'src/features/push/project';

import { OutletContextData } from './type';

function PushProjectInfoPage() {
  const { project } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="项目 ID">{project.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="项目 KEY">{project.projectKey ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="合作伙伴">{project.partner ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="项目描述">{project.description ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="项目图标">
            {project.icon ? (
              <Image src={project.icon} alt="icon" width={100} height={100} style={{ objectFit: 'cover' }} />
            ) : (
              <div />
            )}
          </Descriptions.Item>
          <Descriptions.Item label="项目状态">{toPushProjectStatusText(project.status)}</Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${project.createBy}/info`}>{project.createBy}</Link>
          </Descriptions.Item>
          {project.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${project.updateBy}/info`}>{project.updateBy}</Link>
            </Descriptions.Item>
          )}
          {project.deleteBy && (
            <Descriptions.Item label="删除人">
              <Link to={`/organization/user/${project.deleteBy}/info`}>{project.deleteBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </>
  );
}

export default PushProjectInfoPage;
