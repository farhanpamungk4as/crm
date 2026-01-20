import React, { type ReactNode, useState } from 'react';
import { Popover, Button, Space, Select, Input, DatePicker, Tag } from 'antd';
import {
  FilterOutlined,
  ClearOutlined,
  CheckOutlined,
  PlusOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

export interface FilterCondition {
  id: string;
  field: string;
  operator: string;
  value: any;
}

export interface FilterFieldOption {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'daterange';
  operators?: string[];
  options?: { label: string; value: any }[];
  showSearch?: boolean;           // ✅ TAMBAHKAN INI
  onSearch?: (value: string) => void; // ✅ TAMBAHKAN INI - callback untuk search
  searchPlaceholder?: string;     // ✅ TAMBAHKAN INI - placeholder untuk search
  loading?: boolean;
}

export interface FilterPopoverProps {
  trigger?: ReactNode;
  fields: FilterFieldOption[];
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  onApply: (conditions: FilterCondition[]) => void;
  onReset: () => void;
  activeFiltersCount?: number;
  width?: number;
  placement?: any;
  applyButtonText?: string;
  resetButtonText?: string;
  initialConditions?: FilterCondition[];
}

// Default operators based on field type
const getDefaultOperators = (type: string): string[] => {
  switch (type) {
    case 'text':
      return ['equals', 'not_equals', 'contains', 'not_contains', 'starts_with', 'ends_with', 'is_empty', 'is_not_empty'];
    case 'number':
      return ['equals', 'not_equals', 'greater_than', 'less_than', 'greater_than_or_equal', 'less_than_or_equal', 'between'];
    case 'select':
      return ['equals', 'not_equals', 'in', 'not_in', 'is'];
    case 'date':
      return ['equals', 'not_equals', 'after', 'before', 'between', 'last_n_days', 'next_n_days'];
    case 'daterange':
      return ['between'];
    default:
      return ['equals', 'not_equals'];
  }
};

// Operator labels
const operatorLabels: { [key: string]: string } = {
  equals: '=',
  not_equals: '≠',
  contains: 'Contains',
  not_contains: 'Not Contains',
  starts_with: 'Starts With',
  ends_with: 'Ends With',
  is_empty: 'Is Empty',
  is_not_empty: 'Is Not Empty',
  greater_than: '>',
  less_than: '<',
  greater_than_or_equal: '≥',
  less_than_or_equal: '≤',
  between: 'Between',
  in: 'In',
  not_in: 'Not In',
  after: 'After',
  before: 'Before',
  last_n_days: 'Last N Days',
  next_n_days: 'Next N Days',
  is: 'Is',
};

const FilterPopover: React.FC<FilterPopoverProps> = ({
  trigger,
  fields,
  visible,
  onVisibleChange,
  onApply,
  onReset,
  activeFiltersCount = 0,
  width = 680,
  placement = 'bottomRight',
  applyButtonText = 'Apply Filters',
  resetButtonText = 'Reset All',
  initialConditions = [],
}) => {
  const [conditions, setConditions] = useState<FilterCondition[]>(
    initialConditions.length > 0 ? initialConditions : []
  );

  // Add new filter condition
  const addCondition = () => {
    const newCondition: FilterCondition = {
      id: `filter_${Date.now()}`,
      field: '',
      operator: '',
      value: null,
    };
    setConditions([...conditions, newCondition]);
  };

  // Remove filter condition
  const removeCondition = (id: string) => {
    setConditions(conditions.filter((c) => c.id !== id));
  };

  // Update filter condition
  const updateCondition = (id: string, updates: Partial<FilterCondition>) => {
    setConditions(
      conditions.map((c) => {
        if (c.id === id) {
          const updatedCondition = { ...c, ...updates };
          
          // Reset operator and value when field changes
          if (updates.field !== undefined && updates.field !== c.field) {
            const fieldConfig = fields.find((f) => f.key === updates.field);
            const operators = fieldConfig?.operators || getDefaultOperators(fieldConfig?.type || 'text');
            updatedCondition.operator = operators[0] || 'equals';
            updatedCondition.value = null;
          }
          
          
          return updatedCondition;
        }
        return c;
      })
    );
  };

  // Get field configuration
  const getFieldConfig = (fieldKey: string): FilterFieldOption | undefined => {
    return fields.find((f) => f.key === fieldKey);
  };

  // Render value input based on field type and operator
  const renderValueInput = (condition: FilterCondition) => {
    const fieldConfig = getFieldConfig(condition.field);
    if (!fieldConfig) return null;

    // Don't show value input for operators that don't need it
    if (['is_empty', 'is_not_empty'].includes(condition.operator)) {
      return null;
    }

    const commonStyle = {
      backgroundColor: 'var(--theme-bg-secondary)',
      borderColor: 'var(--theme-border-primary)',
    };

    switch (fieldConfig.type) {
      case 'text':
  // ✅ TAMBAHKAN: Khusus untuk operator 'is', tampilkan select Set/Not Set
  if (condition.operator === 'is') {
    return (
      <Select
        placeholder="Select status"
        value={condition.value}
        onChange={(value) => updateCondition(condition.id, { value })}
        allowClear
        style={{ ...commonStyle, minWidth: '160px' }}
        dropdownStyle={{
          backgroundColor: 'var(--theme-bg-secondary)',
          borderColor: 'var(--theme-border-primary)',
        }}
      >
        <Option value="NOT_NULL">Set</Option>
        <Option value="NULL">Not Set</Option>
      </Select>
    );
  }
  
  // ✅ Untuk operator lainnya, tampilkan text input biasa
  return (
    <Input
      placeholder="Value"
      value={condition.value || ''}
      onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
      style={{ ...commonStyle, minWidth: '180px' }}
    />
  );

      case 'number':
        if (condition.operator === 'between') {
          const [min, max] = Array.isArray(condition.value) ? condition.value : [null, null];
          return (
            <Space.Compact>
              <Input
                type="number"
                placeholder="Min"
                value={min || ''}
                onChange={(e) =>
                  updateCondition(condition.id, {
                    value: [e.target.value, max],
                  })
                }
                style={{ ...commonStyle, width: '90px' }}
              />
              <Input
                type="number"
                placeholder="Max"
                value={max || ''}
                onChange={(e) =>
                  updateCondition(condition.id, {
                    value: [min, e.target.value],
                  })
                }
                style={{ ...commonStyle, width: '90px' }}
              />
            </Space.Compact>
          );
        }
        return (
          <Input
            type="number"
            placeholder="Value"
            value={condition.value || ''}
            onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
            style={{ ...commonStyle, width: '120px' }}
          />
        );

     case 'select':
  if (condition.operator === 'is') {
    return (
      <Select
        placeholder="Select status"
        value={condition.value}
        onChange={(value) => updateCondition(condition.id, { value })}
        allowClear
        style={{ ...commonStyle, minWidth: '160px' }}
        dropdownStyle={{
          backgroundColor: 'var(--theme-bg-secondary)',
          borderColor: 'var(--theme-border-primary)',
        }}
      >
        <Option value="NOT_NULL">Set</Option>
        <Option value="NULL">Not Set</Option>
      </Select>
    );
  }

  if (['in', 'not_in'].includes(condition.operator)) {
    return (
      <Select
        mode="multiple"
        placeholder="Select values"
        value={condition.value || []}
        onChange={(value) => updateCondition(condition.id, { value })}
        showSearch={fieldConfig.showSearch}
        onSearch={fieldConfig.onSearch}
        filterOption={fieldConfig.showSearch ? false : undefined}
        loading={fieldConfig.loading}
        notFoundContent={fieldConfig.loading ? 'Loading...' : 'No data'}
        style={{ ...commonStyle, minWidth: '200px' }}
        dropdownStyle={{
          backgroundColor: 'var(--theme-bg-secondary)',
          borderColor: 'var(--theme-border-primary)',
        }}
      >
        {fieldConfig.options?.map((opt) => (
          <Option key={opt.value} value={opt.value}>
            {opt.label}
          </Option>
        ))}
      </Select>
    );
  }
  
  return (
    <Select
      placeholder={fieldConfig.searchPlaceholder || "Select"}
      value={condition.value}
      onChange={(value) => updateCondition(condition.id, { value })}
      allowClear
      showSearch={fieldConfig.showSearch}
      onSearch={fieldConfig.onSearch}
      filterOption={fieldConfig.showSearch ? false : undefined}
      loading={fieldConfig.loading}
      notFoundContent={fieldConfig.loading ? 'Loading...' : 'No data'}
      style={{ ...commonStyle, minWidth: '160px' }}
      dropdownStyle={{
        backgroundColor: 'var(--theme-bg-secondary)',
        borderColor: 'var(--theme-border-primary)',
      }}
    >
      {fieldConfig.options?.map((opt) => (
        <Option key={opt.value} value={opt.value}>
          {opt.label}
        </Option>
      ))}
    </Select>
  );

      case 'date':
        if (condition.operator === 'between') {
          return (
            <RangePicker
              value={
                condition.value && Array.isArray(condition.value)
                  ? [
                      condition.value[0] ? dayjs(condition.value[0]) : null,
                      condition.value[1] ? dayjs(condition.value[1]) : null,
                    ]
                  : null
              }
              onChange={(dates) => {
                if (dates) {
                  updateCondition(condition.id, {
                    value: [
                      dates[0] ? dates[0].format('YYYY-MM-DD') : null,
                      dates[1] ? dates[1].format('YYYY-MM-DD') : null,
                    ],
                  });
                } else {
                  updateCondition(condition.id, { value: null });
                }
              }}
              style={{ ...commonStyle, minWidth: '240px' }}
              popupClassName="theme-date-picker-dropdown"
            />
          );
        }
        if (['last_n_days', 'next_n_days'].includes(condition.operator)) {
          return (
            <Input
              type="number"
              placeholder="Days"
              value={condition.value || ''}
              onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
              style={{ ...commonStyle, width: '100px' }}
            />
          );
        }
        return (
          <DatePicker
            value={condition.value ? dayjs(condition.value) : null}
            onChange={(date) =>
              updateCondition(condition.id, {
                value: date ? date.format('YYYY-MM-DD') : null,
              })
            }
            style={{ ...commonStyle, minWidth: '140px' }}
            popupClassName="theme-date-picker-dropdown"
          />
        );

      case 'daterange':
        return (
          <RangePicker
            value={
              condition.value && Array.isArray(condition.value)
                ? [
                    condition.value[0] ? dayjs(condition.value[0]) : null,
                    condition.value[1] ? dayjs(condition.value[1]) : null,
                  ]
                : null
            }
            onChange={(dates) => {
              if (dates) {
                updateCondition(condition.id, {
                  value: [
                    dates[0] ? dates[0].format('YYYY-MM-DD') : null,
                    dates[1] ? dates[1].format('YYYY-MM-DD') : null,
                  ],
                });
              } else {
                updateCondition(condition.id, { value: null });
              }
            }}
            style={{ ...commonStyle, minWidth: '240px' }}
            popupClassName="theme-date-picker-dropdown"
          />
        );

      default:
        return null;
    }
  };


  // Handle apply
const handleApply = () => {
  console.log('🔍 FilterPopover - All conditions:', conditions); // ✅ DEBUG
  
  // Filter out incomplete conditions
  const validConditions = conditions.filter((c) => {
    if (!c.field || !c.operator) return false;
    
    // Operators that don't need value
    if (['is_empty', 'is_not_empty'].includes(c.operator)) return true;
    
    // Check if value exists (allow 0, false, but not null/undefined/empty string)
    const hasValue = c.value !== null && c.value !== undefined && c.value !== '';
    
    console.log('🔍 Condition check:', { 
      field: c.field, 
      operator: c.operator, 
      value: c.value, 
      hasValue,
      valueType: typeof c.value 
    }); // ✅ DEBUG
    
    return hasValue;
  });
  
  console.log('🔍 FilterPopover - Valid conditions:', validConditions); // ✅ DEBUG
  
  onApply(validConditions);
  onVisibleChange(false);
};

  // Handle reset
  const handleReset = () => {
    setConditions([]);
    onReset();
  };

  const filterContent = (
    <div
      className="theme-bg-secondary theme-text-primary"
      style={{ width: `${width}px`, maxHeight: '70vh', overflow: 'auto' }}
    >
      {/* Header */}
      <div className="pb-3 mb-4 border-b theme-border" style={{ borderBottomWidth: '1px' }}>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div
              className="flex items-center justify-center"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                background: 'var(--theme-emerald-500)',
              }}
            >
              <FilterOutlined style={{ color: 'white', fontSize: '14px' }} />
            </div>
            <span
              style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)' }}
            >
              Filters
            </span>
          </div>

          {activeFiltersCount > 0 && (
            <Tag
              style={{
                margin: 0,
                borderRadius: '4px',
                padding: '1px 8px',
                fontSize: '12px',
                background: 'var(--theme-emerald-500)',
                color: 'white',
                border: 'none',
                fontWeight: 500,
              }}
            >
              {activeFiltersCount} active
            </Tag>
          )}
        </div>
      </div>

      {/* Filter Conditions */}
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        {conditions.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '20px',
              color: 'var(--theme-text-tertiary)',
              fontSize: '13px',
            }}
          >
            No filters added yet. Click "Add Filter" to start.
          </div>
        ) : (
          conditions.map((condition, index) => {
            const fieldConfig = getFieldConfig(condition.field);
            const operators = fieldConfig?.operators || getDefaultOperators(fieldConfig?.type || 'text');

            return (
              <div
                key={condition.id}
                style={{
                    width: '100%', // ✅ TAMBAHKAN ini agar full width
    minWidth: '650px',
                  padding: '8px 12px',
                  background: 'var(--theme-bg-tertiary)',
                  borderRadius: '8px',
                  border: '1px solid var(--theme-border-secondary)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}>
                  {/* Filter Number Badge */}
                  <div
                    style={{
                      minWidth: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      background: 'var(--theme-emerald-500)',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {index + 1}
                  </div>

                  {/* Field Selector */}
                  <Select
                    placeholder="Field"
                    value={condition.field || undefined}
                    onChange={(value) => updateCondition(condition.id, { field: value })}
                    style={{ minWidth: '140px', flex: '0 0 auto' }}
                    dropdownStyle={{
                      backgroundColor: 'var(--theme-bg-secondary)',
                      borderColor: 'var(--theme-border-primary)',
                    }}
                  >
                    {fields.map((field) => (
                      <Option key={field.key} value={field.key}>
                        {field.label}
                      </Option>
                    ))}
                  </Select>

                  {/* Operator Selector */}
                  {condition.field && (
                <Select
                  placeholder="Operator"
                  value={condition.operator}
                  onChange={(value) =>
                    updateCondition(condition.id, { operator: value })
                  }
                  style={{ minWidth: '120px', flex: '0 0 auto' }}
                  dropdownStyle={{
                    backgroundColor: 'var(--theme-bg-secondary)',
                    borderColor: 'var(--theme-border-primary)',
                  }}
                >
                  {operators.map((op) => (
                  <Option 
  key={op} 
  value={op}
>
  {operatorLabels[op] || op}
</Option>
                  ))}
                </Select>
              )}

                  {/* Value Input */}
                  {condition.field && condition.operator && (
                    <div style={{ flex: '1 1 auto', minWidth: '120px' }}>
                      {renderValueInput(condition)}
                    </div>
                  )}

                  {/* Remove Button */}
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<CloseOutlined />}
                    onClick={() => removeCondition(condition.id)}
                    style={{ 
                      minWidth: 'auto', 
                      padding: '4px',
                      flex: '0 0 auto',
                      height: '28px',
                      width: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  />
                </div>
              </div>
            );
          })
        )}

        {/* Add Filter Button */}
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={addCondition}
          block
          style={{
            borderColor: 'var(--theme-border-primary)',
            color: 'var(--theme-text-secondary)',
            height: '36px',
            marginTop: '8px',
          }}
        >
          Add Filter
        </Button>
      </Space>

      {/* Action Buttons */}
      <div
        className="flex gap-2 mt-4 pt-3 border-t theme-border"
        style={{ borderTopWidth: '1px' }}
      >
        <Button
          icon={<ClearOutlined />}
          onClick={handleReset}
          className="flex-1 theme-button"
          style={{
            height: '32px',
            fontSize: '13px',
            fontWeight: 500,
            borderRadius: '6px',
            backgroundColor: 'var(--theme-bg-secondary)',
            color: 'var(--theme-text-primary)',
            borderColor: 'var(--theme-border-primary)',
            transition: 'all 0.2s ease',
          }}
        >
          {resetButtonText}
        </Button>

        <Button
          type="primary"
          icon={<CheckOutlined />}
          onClick={handleApply}
          disabled={conditions.length === 0}
          style={{
            flex: 1,
            height: '32px',
            fontSize: '13px',
            fontWeight: 500,
            borderRadius: '6px',
            background: 'var(--theme-emerald-500)',
            border: 'none',
            color: 'white',
            transition: 'all 0.2s ease',
          }}
        >
          {applyButtonText}
        </Button>
      </div>
    </div>
  );

  /* Default Trigger */
  const defaultTrigger = (
    <Button
      icon={<FilterOutlined />}
      className="theme-button relative"
      style={{
        fontSize: '13px',
        height: '32px',
        borderRadius: '6px',
        fontWeight: activeFiltersCount > 0 ? 500 : 400,
        background:
          activeFiltersCount > 0 ? 'var(--theme-emerald-500)' : 'var(--theme-bg-secondary)',
        color: activeFiltersCount > 0 ? 'white' : 'var(--theme-text-primary)',
        borderColor: 'var(--theme-border-primary)',
        transition: 'all 0.2s ease',
      }}
    >
      Filters

      {activeFiltersCount > 0 && (
        <span
          className="absolute flex items-center justify-center font-bold rounded-full"
          style={{
            top: '-6px',
            right: '-6px',
            width: '18px',
            height: '18px',
            fontSize: '11px',
            background: 'var(--theme-red-500)',
            color: 'white',
            boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          }}
        >
          {activeFiltersCount}
        </span>
      )}
    </Button>
  );

  return (
    <Popover
      content={filterContent}
      title={null}
      trigger="click"
      open={visible}
      onOpenChange={onVisibleChange}
      placement={placement}
      overlayClassName="theme-popover"
      overlayInnerStyle={{
        padding: '16px',
        borderRadius: '8px',
        background: 'var(--theme-bg-secondary)',
        border: `1px solid var(--theme-border-primary)`,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08), 0 0 1px rgba(0, 0, 0, 0.1)',
      }}
    >
      {trigger || defaultTrigger}
    </Popover>
  );
};

export default FilterPopover;
