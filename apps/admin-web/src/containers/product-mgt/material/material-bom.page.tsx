import { Button, Card, message } from 'antd';
import dayjs from 'dayjs';
import { useOutletContext, useParams } from 'react-router-dom';
import styled from 'styled-components';

import { AdTable } from 'src/components/antd/ad-table';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { toMaterialTypeText, useMaterialBomItemList } from 'src/features/material';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { pms } from 'src/services';

import { getMaterialBomColumns, getMaterialBomExportColumns } from './material-bom.column';
import MaterialBomEditor from './material-bom.editor';
import { OutletContextData } from './type';

type State = {
  editorVisible: boolean;
  exportVisible: boolean;
};

const initState: State = {
  editorVisible: false,
  exportVisible: false,
};

const reducers = {
  openEditor(state: State) {
    state.editorVisible = true;
  },
  closeEditor(state: State) {
    state.editorVisible = false;
  },
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
};

const MaterialBomPage: React.FC = () => {
  const { material } = useOutletContext<OutletContextData>();
  const [{ editorVisible, exportVisible }, dispatch] = useSlice(reducers, initState);
  const { id } = useParams();
  const [{ result: bom, loading, request }, getMaterialBomList] = useMaterialBomItemList(id);

  const [, deleteMaterialBom] = useApi(pms.deleteMaterialBomItem, {
    onSuccess: () => {
      message.success('移除成功');
      getMaterialBomList(request);
    },
    onFailure: (err) => {
      message.error(err.message);
    },
  });

  const [, updateMaterialBom] = useApi(pms.updateMaterialBomItem, {
    onSuccess: () => message.success('编辑成功'),
    onFailure: (err) => message.error(err.message),
  });

  const columns = getMaterialBomColumns({
    onRemove: (record) => deleteMaterialBom({ materialId: id, bomItemMid: record.material.id }),
    onUpdateQuantity: (quantity: number, bomItemMid: string) =>
      updateMaterialBom({ materialId: id, bomItemMid, body: { quantity } }),
  });

  const exportColumns = getMaterialBomExportColumns();

  return (
    <PageBox>
      <Card>
        <AdTable
          columns={columns}
          title="子物料"
          loading={loading}
          extraTools={
            <>
              <Button type="primary" onClick={dispatch.openEditor}>
                添加子物料
              </Button>
            </>
          }
          scroll={{ x: 'max-content' }}
          dataSource={bom}
          pagination={false}
          showColumnsFilter={false}
          rowKey={(record) => record.material.id}
          onExport={bom && bom.length > 0 ? dispatch.openExport : null}
        />
        <div style={{ marginTop: 24 }} />
      </Card>
      {editorVisible && (
        <MaterialBomEditor
          materialId={id}
          bomList={bom}
          onClose={dispatch.closeEditor}
          onFinish={() => getMaterialBomList(request)}
        />
      )}
      {exportVisible && (
        <ExportModal
          dataSource={bom.map((item) => ({
            code: item.material.code,
            name: item.material.name,
            type: toMaterialTypeText(item.material.type),
            picture: item.material.picture,
            description: item.material.description,
            quantity: item.quantity,
          }))}
          columns={exportColumns}
          options={{ showRowNo: true }}
          filename={`${material?.name}子物料清单-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title={`${material?.name}子物料清单导出`}
          total={bom.length}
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

export default MaterialBomPage;
