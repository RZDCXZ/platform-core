import { Button, Card, message } from 'antd';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';

import { AdTable } from 'src/components/antd/ad-table';
import { useMaterialResourceList } from 'src/features/material';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { pms } from 'src/services';

import { getMaterialResourceColumns } from './material-resource.column';
import { MaterialResourceEditor } from './material-resource.editor';

type State = {
  editorVisible: boolean;
};

const initState: State = {
  editorVisible: false,
};

const reducers = {
  openEditor(state: State) {
    state.editorVisible = true;
  },
  closeEditor(state: State) {
    state.editorVisible = false;
  },
};

const MaterialResourcePage: React.FC = () => {
  const { id } = useParams();
  const [{ editorVisible }, dispatch] = useSlice(reducers, initState);
  const [{ result: resources, loading, request }, getMaterialResourceList] = useMaterialResourceList(id);

  const [, deleteMaterialResource] = useApi(pms.deleteMaterialResource, {
    onSuccess: () => {
      message.success('移除成功');
      getMaterialResourceList(request);
    },
    onFailure: (err) => {
      message.error(err.message);
    },
  });

  const resourceColumns = getMaterialResourceColumns({
    onRemove: (record) =>
      deleteMaterialResource({
        materialId: id,
        resourceId: record.id,
      }),
  });

  return (
    <PageBox>
      <Card>
        <AdTable
          columns={resourceColumns}
          title="资源管理"
          loading={loading}
          extraTools={
            <>
              <Button onClick={() => dispatch.openEditor()} type="primary">
                添加资源
              </Button>
            </>
          }
          scroll={{ x: 'max-content' }}
          dataSource={resources}
          pagination={false}
          showColumnsFilter={false}
        />
        <div style={{ marginTop: 24 }} />
      </Card>
      {editorVisible && (
        <MaterialResourceEditor
          materialId={id}
          onClose={dispatch.closeEditor}
          onFinish={() => getMaterialResourceList(request)}
        />
      )}
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;

  .ant-card .ant-card-body {
    padding: 0;
  }
`;

export default MaterialResourcePage;
