import { UploadOutlined } from '@ant-design/icons';
import { DeviceStockStatus } from '@haivivi/pms-sdk-ts';
import { Button, Flex, Form, Input, Modal, Select, Upload } from 'antd';
import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { styled } from 'styled-components';

import { MAX_TABLE_RECORDS } from 'src/config';
import { useSlice } from 'src/lib/react-slice';
import { ImportValidateError, XlsxImportFile } from 'src/lib/react-xlsx';
import { readXlsx } from 'src/lib/xlsx';
import { pms } from 'src/services';
import { tusUploadFile } from 'src/services/tus-upload';

import { boundColumns } from './stock.column';

type StockImporterProps = {
  onClose?: () => void;
};

enum ImportStatus {
  INIT = 'INIT',
  INVALID = 'INVALID',
  UPLOADING = 'UPLOADING',
  FAILURE = 'FAILURE',
  READY = 'READY',
  IMPORTING = 'IMPORTING',
}

type State = {
  importStatus: ImportStatus;
  fileUrl: string;
  importType: DeviceStockStatus;
  error?: ImportValidateError[];
  fail?: any;
};

const initState: State = {
  importStatus: ImportStatus.INIT,
  fileUrl: '',
  importType: DeviceStockStatus.IN_STOCK,
};

const reducers = {
  setImportType: (state: State, type: DeviceStockStatus) => {
    state.importType = type;
  },
  upload: (state: State) => {
    state.importStatus = ImportStatus.UPLOADING;
  },
  invalid: (state: State, error: ImportValidateError[]) => {
    state.importStatus = ImportStatus.INVALID;
    state.error = error;
  },
  failed: (state: State, fail: any) => {
    state.importStatus = ImportStatus.FAILURE;
    state.fail = fail;
  },
  ready: (state: State, url: string) => {
    state.importStatus = ImportStatus.READY;
    state.fileUrl = url;
    state.error = [];
    state.fail = undefined;
  },
  importing: (state: State) => {
    state.importStatus = ImportStatus.IMPORTING;
  },
  uploadfailed: (state: State, fail: string) => {
    state.importStatus = ImportStatus.INIT;
    state.fail = fail;
  },
};

function readFile(file: XlsxImportFile): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      const data = e.target?.result;
      if (data) {
        resolve(data as unknown as Buffer);
      } else {
        reject(new Error('文件读取失败'));
      }
    };
    reader.onerror = (e) => {
      reject(e);
    };
    reader.readAsArrayBuffer(file);
  });
}

function getTip(status: ImportStatus) {
  switch (status) {
    case ImportStatus.INVALID:
      return '文件校验失败';
    case ImportStatus.UPLOADING:
      return '正在上传和校验文件...';
    case ImportStatus.READY:
      return '文件校验成功,准备导入...';
  }
}

const StockImporter: React.FC<StockImporterProps> = (props) => {
  const [form] = Form.useForm();

  const { onClose } = props;
  const [{ importStatus, importType, fileUrl, error, fail }, dispatch] = useSlice(reducers, initState);
  const template = importType === DeviceStockStatus.IN_STOCK ? 'batch-inbound.xlsx' : 'batch-outbound.xlsx';
  const nav = useNavigate();
  const columns = boundColumns;

  const handleImport = () => {
    dispatch.importing();
    const api = importType === DeviceStockStatus.IN_STOCK ? pms.inboundDeviceBatch : pms.outboundDeviceBatch;
    const { notes } = form.getFieldsValue();

    api({ body: { fileUrl, notes } })
      .then(() => nav('/product-mgt/devices/stock-txn'))
      .catch(() => dispatch.failed('导入失败,请重新导入'));
  };

  const customRequest = async (options: any) => {
    const validateErrors: ImportValidateError[] = [];
    dispatch.upload();
    const { file } = options;

    const fileData = await readFile(file);
    const rows = readXlsx({ columns, fileData });

    if (rows.length === 0) {
      validateErrors.push({
        row: 1,
        message: '文件内容为空',
      });
      dispatch.invalid(validateErrors);
      return;
    }

    if (rows.length > Number(MAX_TABLE_RECORDS)) {
      validateErrors.push({
        row: 1,
        message: `文件内容超过${Number(MAX_TABLE_RECORDS)}条`,
      });
      dispatch.invalid(validateErrors);
      return;
    }

    // 移除空 string, --, / 等，并进行 trim
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      for (const key in row) {
        if (typeof row[key] === 'string') {
          row[key] = (row[key] as string).trim() as any;
          if (row[key] === '' || row[key] === '--' || row[key] === '/') {
            delete row[key];
          }
        }
      }
    }

    for (let i = 0; i < rows.length; i++) {
      if (importType === DeviceStockStatus.IN_STOCK) {
        if (rows[i].reseller || rows[i].outboundType) {
          validateErrors.push({
            row: 1,
            message: '模板选择错误,请选择入库模板',
          });
          dispatch.invalid(validateErrors);
          return;
        }
        if (!rows[i].sn) {
          validateErrors.push({
            row: i + 2,
            message: 'sn错误',
          });
          dispatch.invalid(validateErrors);
        }
      } else {
        // if (!rows[i].reseller) {
        //   validateErrors.push({
        //     row: i + 2,
        //     message: '经销商错误',
        //   });
        // }
        if (!rows[i].sn) {
          validateErrors.push({
            row: i + 2,
            message: 'sn错误',
          });
        }
        if (rows[i].outboundType !== '批发' && rows[i].outboundType !== '零售') {
          validateErrors.push({
            row: i + 2,
            message: '类型错误',
          });
        }
      }
    }
    if (validateErrors.length !== 0) {
      dispatch.invalid(validateErrors);
      return;
    }

    tusUploadFile({ file })
      .then((result) => dispatch.ready(result.url))
      .catch(() => {
        dispatch.uploadfailed('上传失败,请重新上传');
      });
  };

  const Title: ReactNode = (
    <Flex>
      <div style={{ fontSize: 16, fontWeight: 600, width: 72 }}>批量操作</div>&nbsp;
      <Button style={{ padding: 0, height: 0 }} type="link" onClick={() => nav('/product-mgt/devices/stock-txn')}>
        操作记录
      </Button>
    </Flex>
  );

  return (
    <Modal
      title={Title}
      open
      onCancel={onClose}
      width={480}
      okText="导入"
      okButtonProps={{
        disabled:
          importStatus === ImportStatus.INIT ||
          importStatus === ImportStatus.INVALID ||
          importStatus === ImportStatus.IMPORTING ||
          importStatus === ImportStatus.UPLOADING,
      }}
      cancelButtonProps={{ disabled: importStatus === ImportStatus.IMPORTING }}
      onOk={handleImport}
    >
      <Container>
        <Form form={form} labelCol={{ span: 3 }}>
          <Form.Item label="出入库">
            <Select
              defaultValue={importType}
              style={{ width: 340 }}
              onSelect={(value) => dispatch.setImportType(value)}
            >
              <Select.Option key={DeviceStockStatus.IN_STOCK} value={DeviceStockStatus.IN_STOCK}>
                入库
              </Select.Option>
              <Select.Option key={DeviceStockStatus.STOCK_OUT} value={DeviceStockStatus.STOCK_OUT}>
                出库
              </Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="文件">
            <Upload maxCount={1} accept=".xlsx, .xls" customRequest={customRequest} showUploadList={false}>
              <Button
                style={{ marginRight: 12 }}
                loading={importStatus === ImportStatus.UPLOADING}
                disabled={importStatus === ImportStatus.UPLOADING || importStatus === ImportStatus.IMPORTING}
              >
                <UploadOutlined />
                上传文件
              </Button>
            </Upload>
            <a href={`/templates/${template}`} target="_blank" rel="noreferrer">
              下载文件模版
            </a>
            <p>{getTip(importStatus)}</p>
            {error &&
              error.slice(0, 10).map((err, index) => (
                <p key={index} style={{ color: 'red' }}>
                  第{err.row}行: {err.message}
                </p>
              ))}
            {fail && <p style={{ color: 'red' }}>{fail}</p>}
          </Form.Item>
          <Form.Item label="备注" name="notes">
            <Input.TextArea
              placeholder="请输入备注,非必填"
              autoComplete="off"
              autoSize={{ minRows: 4, maxRows: 4 }}
              allowClear
            />
          </Form.Item>
        </Form>
      </Container>
    </Modal>
  );
};

export default StockImporter;

const Container = styled.div`
  padding: 24px 0;
`;
