import { Input } from 'antd';
import { get, merge, pick, set } from 'lodash';
import React, { ReactElement, TdHTMLAttributes } from 'react';
import { styled } from 'styled-components';

import { CaseReducerActions, useSlice } from 'src/lib/react-slice';

import './ad-editable-cell.css';

interface State {
  editing: boolean;
  initialValue: any;
  value: any;
}

const reducers = {
  showEdit(state: State) {
    state.editing = true;
  },
  hideEdit(state: State, update: boolean = false) {
    state.editing = false;
    if (update) {
      state.initialValue = state.value;
    } else {
      state.value = state.initialValue;
    }
  },
  setValue(state: State, value: any) {
    state.value = value;
  },
};

const CellWrapper = styled.div`
  .ant-form-item {
    margin-bottom: 0;
  }
  .ant-upload-wrapper .ant-upload-list.ant-upload-list-picture-card .ant-upload-list-item {
    border: none;
  }
  .ant-color-picker-trigger.ant-color-picker-sm {
    padding: 5px 24px 5px 12px;
    height: auto;
  }
`;

export type EditorProps = {
  onSave: (newValue?: any, override?: boolean) => Promise<boolean>;
  onCancel: () => void;
  onBlur: () => void;
  onChange: (newValue: any) => void;
  defaultValue: any;
};

export type EditorComponent = ReactElement<Partial<EditorProps>>;

export type EditorContext = {
  props: Partial<EditableCellProps>;
  editorProps: EditorProps;
  state: State;
  dispatch: CaseReducerActions<typeof reducers>;
};

/**
 * 可编辑的单元格，目前是备注
 */
export interface EditableCellProps<RecordType = any> extends TdHTMLAttributes<HTMLTableCellElement> {
  record: RecordType;
  editable?: boolean;
  dataIndex?: string | string[];
  title?: string;
  initialValue?: any;
  dataKey?: string;
  editor?: EditorComponent;
  forceEditing?: boolean;
  renderEditor?: (context: EditorContext) => React.ReactNode;
  handleSave?: (update: Partial<RecordType>, record: RecordType) => Promise<boolean>;
}

export const EditableCell: React.FC<EditableCellProps> = ({ children, renderEditor, ...props }) => {
  const {
    title,
    dataIndex,
    record,
    dataKey,
    initialValue: defaultValue,
    editable,
    editor = <Input placeholder="请输入" autoFocus />,
    forceEditing = false,
    handleSave,
    ...restProps
  } = props;

  const key = dataKey ? dataKey : Array.isArray(dataIndex) ? (dataIndex as string[]).join('.') : dataIndex;
  const initialValue = typeof defaultValue === 'function' ? defaultValue(record) : (defaultValue ?? get(record, key));

  const initState: State = {
    editing: false,
    initialValue: initialValue,
    value: initialValue,
  };
  const [state, dispatch] = useSlice(reducers, initState);
  const { editing, value } = state;
  const { hideEdit, showEdit } = dispatch;

  const onSave = async (newValue?: any, override?: boolean): Promise<boolean> => {
    let updatedRecord;
    if (override) {
      updatedRecord = newValue;
    } else {
      const update = set({}, key, newValue ?? value);
      if (key.includes('.')) {
        const topField = key.split('.')[0];
        const partialRecord = pick(record, topField);
        updatedRecord = merge({}, partialRecord, update);
      } else {
        updatedRecord = update;
      }
    }

    const success = await handleSave?.(updatedRecord, record);
    hideEdit(success);
    return success;
  };

  const onCancel = () => {
    hideEdit();
  };

  const onBlur = () => {
    state.initialValue !== state.value ? onSave() : onCancel();
  };

  const onChange = (e: any) => {
    dispatch.setValue(typeof e === 'object' && e.target ? e.target.value : e);
  };

  const editorProps: EditorProps = {
    onSave,
    onCancel,
    onBlur,
    onChange,
    defaultValue: initialValue,
  };

  const context: EditorContext = {
    props,
    editorProps,
    state,
    dispatch,
  };

  let childNode = children;

  if (editable) {
    childNode =
      editing || forceEditing ? (
        <CellWrapper>
          {renderEditor ? renderEditor(context) : React.cloneElement(editor, { ...editorProps })}
        </CellWrapper>
      ) : (
        <div className="editable-cell-value-wrap" style={{ paddingRight: 24 }} onClick={showEdit}>
          {children}
        </div>
      );
  }

  return <td {...restProps}>{childNode}</td>;
};
