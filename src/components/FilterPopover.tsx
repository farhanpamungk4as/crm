import React, { type ReactNode } from 'react';
import { Popover, Button, Space, Divider, Tag } from 'antd';
import {
  FilterOutlined,
  ClearOutlined,
  CheckOutlined,
} from '@ant-design/icons';

export interface FilterField {
  key: string;
  label: string;
  icon?: ReactNode;
  component: ReactNode;
  helpText?: string;
}

export interface FilterPopoverProps {
  trigger?: ReactNode;
  fields: FilterField[];
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  onApply: () => void;
  onReset: () => void;
  activeFiltersCount?: number;
  width?: number;
  placement?: any;
  applyButtonText?: string;
  resetButtonText?: string;
}

const FilterPopover: React.FC<FilterPopoverProps> = ({
  trigger,
  fields,
  visible,
  onVisibleChange,
  onApply,
  onReset,
  activeFiltersCount = 0,
  width = 420,
  placement = 'bottomRight',
  applyButtonText = 'Apply Filters',
  resetButtonText = 'Reset All',
}) => {
  const filterContent = (
    <div
      className="theme-bg-secondary theme-text-primary"
      style={{ width: `${width}px` }}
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
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)' }}>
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

      {/* Filter Fields */}
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        {fields.map((field, index) => (
          <React.Fragment key={field.key}>
            {index > 0 && (
              <Divider className="theme-border" style={{ margin: '12px 0', borderTopWidth: '1px' }} />
            )}

            <div style={{ marginBottom: '4px' }}>
              <label
                className="flex items-center gap-2 mb-2"
                style={{ 
                  color: 'var(--theme-text-primary)', 
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                {field.icon}
                {field.label}
              </label>

              {field.component}

              {field.helpText && (
                <div
                  className="text-xs mt-1"
                  style={{ 
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '11px',
                    lineHeight: '1.4',
                  }}
                >
                  {field.helpText}
                </div>
              )}
            </div>
          </React.Fragment>
        ))}
      </Space>

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4 pt-3 border-t theme-border" style={{ borderTopWidth: '1px' }}>
        <Button
          icon={<ClearOutlined />}
          onClick={onReset}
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
          onClick={onApply}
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
          activeFiltersCount > 0
            ? 'var(--theme-emerald-500)'
            : 'var(--theme-bg-secondary)',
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