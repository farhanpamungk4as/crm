import React, { useState } from 'react';
import { 
  Table, 
  Form, 
  Input, 
  InputNumber, 
  Select, 
  Button, 
  Space, 
  Popconfirm, 
  Switch,
  Tooltip,
  Checkbox
} from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  SaveOutlined, 
  CloseOutlined,
  CopyOutlined,
} from '@ant-design/icons';

interface Column {
  title: string | (() => React.ReactNode);
  dataIndex: string;
  key: string;
  inputType?: 'number' | 'text' | 'select' | 'switch' | 'textarea';
  selectOptions?: { label: string; value: any }[];
  min?: number;
  max?: number;
  formatter?: (value: any) => string;
  parser?: (value: any) => any;
  render?: (value: any, record: any, index: number) => React.ReactNode;
  editable?: boolean;
  width?: number;
  fixed?: 'left' | 'right';
}

interface EditableTableClickToEditProps {
  columns: Column[];
  dataSource: any[];
  onSave: (record: any, index: number) => void;
  onDelete: (index: number) => void;
  onAdd?: () => void;
  onBulkDelete?: (indices: number[]) => void;
  onDuplicate?: (index: number) => void;
  onEditFull?: (index: number) => void;
  editableFields?: string[];
  addButtonText?: string;
  emptyText?: string | React.ReactNode;
  loading?: boolean;
  showBulkActions?: boolean;
  showDuplicate?: boolean;
  autoCalculate?: (record: any) => any;
  rowClassName?: (record: any, index: number) => string;
}

interface EditableCellProps {
  editing: boolean;
  dataIndex: string;
  title: string;
  inputType: 'number' | 'text' | 'select' | 'switch' | 'textarea';
  record: any;
  index: number;
  children: React.ReactNode;
  selectOptions?: { label: string; value: any }[];
  min?: number;
  max?: number;
  formatter?: (value: any) => string;
  parser?: (value: any) => any;
  onClick?: () => void;
}

const EditableCell: React.FC<EditableCellProps> = ({
  editing,
  dataIndex,
  title,
  inputType,
  record,
  index,
  children,
  selectOptions,
  min,
  max,
  formatter,
  parser,
  onClick,
  ...restProps
}) => {
  let inputNode;

  switch (inputType) {
    case 'number':
      inputNode = (
        <InputNumber
          style={{ width: '100%' }}
          min={min}
          max={max}
          formatter={formatter}
          parser={parser}
          autoFocus
        />
      );
      break;
    case 'select':
      inputNode = (
        <Select 
          style={{ width: '100%' }}
          showSearch
          optionFilterProp="children"
          autoFocus
        >
          {selectOptions?.map(opt => (
            <Select.Option key={opt.value} value={opt.value}>
              {opt.label}
            </Select.Option>
          ))}
        </Select>
      );
      break;
    case 'switch':
      inputNode = <Switch autoFocus />;
      break;
    case 'textarea':
      inputNode = <Input.TextArea rows={2} autoFocus />;
      break;
    default:
      inputNode = <Input autoFocus />;
  }

  return (
    <td {...restProps} onClick={onClick} style={{ cursor: editing ? 'default' : 'pointer' }}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          style={{ margin: 0 }}
          rules={[
            {
              required: false,
              message: `Please input ${title}!`,
            },
          ]}
        >
          {inputNode}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  );
};

const EditableTableClickToEdit: React.FC<EditableTableClickToEditProps> = ({
  columns,
  dataSource,
  onSave,
  onDelete,
  onAdd,
  onBulkDelete,
  onDuplicate,
  onEditFull,
  editableFields = [],
  addButtonText = 'Add Item',
  emptyText = 'No data',
  loading = false,
  showBulkActions = false,
  showDuplicate = false,
  autoCalculate,
  rowClassName,
}) => {
  const [form] = Form.useForm();
  const [editingKey, setEditingKey] = useState<string>('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const isEditing = (record: any, dataIndex: string) => {
    const rowIndex = dataSource.indexOf(record);
    return editingKey === `${rowIndex}-${dataIndex}`;
  };

  const edit = (record: any, dataIndex: string) => {
    const rowIndex = dataSource.indexOf(record);
    form.setFieldsValue({ [dataIndex]: record[dataIndex] });
    setEditingKey(`${rowIndex}-${dataIndex}`);
  };

  const cancel = () => {
    setEditingKey('');
  };

  const save = async () => {
    try {
      const [rowIndexStr, dataIndex] = editingKey.split('-');
      const rowIndex = parseInt(rowIndexStr);
      const row = await form.validateFields();
      
      const newData = { ...dataSource[rowIndex], ...row };
      
      // Auto calculate if function provided
      const calculatedData = autoCalculate ? autoCalculate(newData) : newData;
      
      onSave(calculatedData, rowIndex);
      setEditingKey('');
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
  };

  const duplicate = (index: number) => {
    if (onDuplicate) {
      onDuplicate(index);
    }
  };

  const handleBulkDelete = () => {
    if (onBulkDelete && selectedRowKeys.length > 0) {
      onBulkDelete(selectedRowKeys);
      setSelectedRowKeys([]);
    }
  };

  // Merge columns dengan editable cells
  const mergedColumns = columns.map((col) => {
    if (!editableFields.includes(col.dataIndex) && col.editable !== true) {
      return col;
    }

    return {
      ...col,
      onCell: (record: any) => {
        const rowIndex = dataSource.indexOf(record);
        const editing = isEditing(record, col.dataIndex);
        
        return {
          record,
          inputType: col.inputType || 'text',
          dataIndex: col.dataIndex,
          title: col.title,
          editing,
          selectOptions: col.selectOptions,
          min: col.min,
          max: col.max,
          formatter: col.formatter,
          parser: col.parser,
          onClick: () => {
            if (!editing && editingKey === '') {
              edit(record, col.dataIndex);
            }
          },
        };
      },
    };
  });

  // Add action column
  const finalColumns = [
    ...mergedColumns,
    {
      title: 'Action',
      key: 'action',
      fixed: 'right' as const,
      render: (_: any, record: any) => {
        const rowIndex = dataSource.indexOf(record);
        const editing = editingKey.startsWith(`${rowIndex}-`);
        
        return editing ? (
          <Space size="small">
            <Tooltip title="Save">
              <Button
                type="text"
                icon={<SaveOutlined />}
                onClick={save}
                size="small"
              />
            </Tooltip>
            <Tooltip title="Cancel">
              <Button
                type="text"
                icon={<CloseOutlined />}
                onClick={cancel}
                size="small"
              />
            </Tooltip>
          </Space>
        ) : (
          <Space size="small">
            {onEditFull && (
              <Tooltip title="Edit All Fields">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  disabled={editingKey !== ''}
                  onClick={() => onEditFull(rowIndex)}
                  size="small"
                />
              </Tooltip>
            )}
            {showDuplicate && (
              <Tooltip title="Duplicate">
                <Button
                  type="text"
                  icon={<CopyOutlined />}
                  disabled={editingKey !== ''}
                  onClick={() => duplicate(rowIndex)}
                  size="small"
                />
              </Tooltip>
            )}
            <Popconfirm
              title="Delete"
              description="Are you sure to delete this item?"
              onConfirm={() => onDelete(rowIndex)}
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title="Delete">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  disabled={editingKey !== ''}
                  size="small"
                />
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  const rowSelection = showBulkActions ? {
    selectedRowKeys,
    onChange: (selectedKeys: React.Key[]) => {
      setSelectedRowKeys(selectedKeys as number[]);
    },
    getCheckboxProps: (record: any) => {
      const rowIndex = dataSource.indexOf(record);
      return {
        disabled: editingKey.startsWith(`${rowIndex}-`),
      };
    },
  } : undefined;

  return (
    <div>
      {showBulkActions && selectedRowKeys.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Space>
            <span>Selected {selectedRowKeys.length} items</span>
            <Popconfirm
              title="Delete selected items"
              description={`Are you sure to delete ${selectedRowKeys.length} items?`}
              onConfirm={handleBulkDelete}
              okText="Yes"
              cancelText="No"
            >
              <Button type="primary" danger icon={<DeleteOutlined />}>
                Delete Selected
              </Button>
            </Popconfirm>
          </Space>
        </div>
      )}
      
      <Form form={form} component={false}>
        <Table
          components={{
            body: {
              cell: EditableCell,
            },
          }}
          bordered
          dataSource={dataSource}
          columns={finalColumns}
          rowKey={(_, index) => index?.toString() || '0'}
          rowSelection={rowSelection}
          rowClassName={rowClassName}
          pagination={false}
          loading={loading}
          locale={{ emptyText }}
        />
      </Form>
    </div>
  );
};

export default EditableTableClickToEdit;