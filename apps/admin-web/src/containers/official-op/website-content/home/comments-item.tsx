import { CloseCircleFilled, EditOutlined, LeftOutlined, PlusOutlined, RightOutlined } from "@ant-design/icons";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Checkbox, Form, Input, Modal } from "antd";
import { cloneDeep, isEmpty, isEqual } from "lodash";
import React, { useContext, useEffect } from "react";
import styled from "styled-components";

import { CommonUploader } from "src/components/uploader";
import { HomeContext } from "src/containers/official-op/website-content/context";
import LanguageSelector from "src/containers/official-op/website-content/language-selector";
import { langOptions } from "src/features/website-content";

const CommentContent = styled.div`
  display: flex;
  margin-bottom: 24px;

  .comment-empty,
  .comment-body {
    width: 210px;
    height: 210px;
    padding: 16px;
    margin: 12px;
    background: rgba(0, 0, 0, 0.04);
    border-radius: 8px;
    border: 1px solid rgba(0, 0, 0, 0.15);

    display: flex;
    flex-direction: column;
  }

  .comment-empty {
    cursor: pointer;
    justify-content: center;
    align-items: center;
  }

  .comment-body {
    justify-content: space-between;

    position: relative;
    z-index: 1;

    .comment-prop {
      display: flex;

      .comment-img {
        border-radius: 50%;
      }

      .comment-text {
        margin-left: 8px;
      }
    }

    .handle-wrap {
      position: absolute;
      display: none;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 0px 6px;
      height: 22px;
      background-color: rgba(0, 0, 0, 0.45);
      border-radius: 12px;
      color: #fff;
      cursor: pointer;
      z-index: 2;
      font-size: 12px;
    }

    .handle-delete {
      top: 6px;
      right: 6px;
    }

    .handle-left {
      top: 94px;
      left: 6px;
    }

    .handle-right {
      top: 94px;
      right: 6px;
    }

    .handle-edit {
      top: 94px;
      left: 78px;
    }

    &.active {
      z-index: 2;
      border: 2px dashed #333;
    }

    &.enter {
      z-index: 3;
      border: 1px dashed #00bafb;
      box-shadow: 0 0 10px #00bafb;
    }

    &:hover {
      cursor: pointer;
      border: 1px dashed #00bafb;
      .handle-wrap {
        display: flex;
      }
    }
  }
`;

const renderComment = ({ comment, onLeft, onRight, onEdit, onDelete, canLeft = true, canRight = true }) => {
  return (
    <div className="comment-body" key={comment?.name}>
      <div>{comment?.content}</div>
      <div className="comment-prop">
        <img
          src={comment?.imageUrl}
          alt="角色头像"
          width={40}
          height={40}
          className={`fit-contain ${comment?.imageCircle ? "comment-img" : ""}`}
        />
        <div className="comment-text">
          <div>{comment?.type}</div>
          <div>{comment?.name}</div>
        </div>
      </div>
      <div className="handle-wrap handle-delete" onClick={onDelete}>
        <CloseCircleFilled twoToneColor="#fff" />
        <span>删除</span>
      </div>
      {canLeft && (
        <div className="handle-wrap handle-left" onClick={onLeft}>
          <LeftOutlined twoToneColor="#fff" />
          <span>前移</span>
        </div>
      )}

      <div className="handle-wrap handle-edit" onClick={onEdit}>
        <EditOutlined twoToneColor="#fff" />
        <span>编辑</span>
      </div>
      {canRight && (
        <div className="handle-wrap handle-right" onClick={onRight}>
          <span>后移</span>
          <RightOutlined twoToneColor="#fff" />
        </div>
      )}
    </div>
  );
};

export function HomeCommentsItem() {
  const { contents, upsertHomeContent, selectedlang, setSelectedlang } = useContext(HomeContext);
  const [disabled, setDisabled] = React.useState(true);
  const [editVisible, setEditVisible] = React.useState(false);
  const [editIndex, setEditIndex] = React.useState(-1);
  const [form] = Form.useForm();
  const [comments, setComments] = React.useState([]);

  const onChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleChange = () => {
    const showDatas = contents.find((content) => content.langCode === selectedlang)?.comments || {};
    setDisabled(isEqual(comments, showDatas));
  };

  const handleLeft = (index) => {
    if (index > 0 && index < comments.length) {
      let newComments = cloneDeep(comments);
      [newComments[index - 1], newComments[index]] = [newComments[index], newComments[index - 1]];
      setComments(newComments);
    }
  };
  const handleRight = (index) => {
    if (index >= 0 && index < comments.length - 1) {
      let newComments = cloneDeep(comments);
      [newComments[index], newComments[index + 1]] = [newComments[index + 1], newComments[index]];
      setComments(newComments);
    }
  };
  const handleEdit = (index) => {
    form.resetFields();
    form.setFieldsValue(comments[index]);
    setEditIndex(index);
    setEditVisible(true);
  };
  const handleDelete = (index) => {
    if (index >= 0 && index < comments.length) {
      setComments([...comments.slice(0, index), ...comments.slice(index + 1)]);
    }
  };

  const handleCreate = () => {
    form.resetFields();
    setEditIndex(-1);
    setEditVisible(true);
  };

  const handleOk = () => {
    const values = form.getFieldsValue();
    if (!isEmpty(values)) {
      if (editIndex >= 0) {
        let newComments = cloneDeep(comments);
        newComments[editIndex] = values;
        setComments(newComments);
      } else {
        let newComments = cloneDeep(comments);
        newComments.push(values);
        setComments(newComments);
      }
    }
    setEditVisible(false);
  };
  const handleCancel = () => {
    setEditVisible(false);
  };

  const onSave = () => {
    upsertHomeContent({
      langCode: selectedlang,
      body: {
        comments,
      },
    });
  };

  useEffect(() => {
    const values = contents.find((content) => content.langCode === selectedlang)?.comments || [];
    setComments(values);
  }, [selectedlang]);

  useEffect(() => {
    handleChange();
  }, [comments]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">用户评价</div>
        <LanguageSelector
          className="content-top-lang"
          defaultValue={selectedlang}
          options={langOptions}
          onChange={onChange}
        />
      </div>
      <CommentContent>
        <div className="comment-empty" onClick={handleCreate}>
          <PlusOutlined />
          <div>添加</div>
        </div>
        {comments.map((comment, index) =>
          renderComment({
            comment,
            onLeft: () => handleLeft(index),
            onEdit: () => handleEdit(index),
            onRight: () => handleRight(index),
            onDelete: () => handleDelete(index),
            canLeft: index !== 0,
            canRight: index !== comments.length - 1,
          })
        )}
      </CommentContent>
      <Button style={{ width: 60 }} type="primary" onClick={onSave} disabled={disabled}>
        保存
      </Button>
      {editVisible && (
        <Modal open width={500} title="编辑用户评价" onOk={handleOk} onCancel={handleCancel}>
          <Form form={form} labelCol={{ span: 4 }} wrapperCol={{ span: 20 }} style={{ padding: "12px 0" }}>
            <Form.Item label="类型" name="type">
              <Input placeholder="请输入" />
            </Form.Item>
            <Form.Item label="名称" name="name">
              <Input placeholder="请输入" />
            </Form.Item>
            <Form.Item label="图片" name="imageUrl" extra="无论图片尺寸如何，将按高度等比例压缩。">
              <CommonUploader dir={uploadPaths.officialWebsite.home.comment.image} maxFiles={1} />
            </Form.Item>
            <Form.Item label="图片展示" name="imageCircle" valuePropName="checked">
              <Checkbox>切为圆形</Checkbox>
            </Form.Item>
            <Form.Item label="内容" name="content">
              <Input.TextArea rows={4} placeholder="请输入" />
            </Form.Item>
          </Form>
        </Modal>
      )}
    </>
  );
}
