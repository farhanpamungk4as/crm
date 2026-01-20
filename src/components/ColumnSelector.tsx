// components/ColumnSelector.tsx

import React, { useState, useEffect } from 'react';
import { Popover, Button, Checkbox, Divider, Space, Input } from 'antd';
import {
  ColumnHeightOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  ReloadOutlined,
  PushpinOutlined,
  SearchOutlined,
  StarFilled,
  AppstoreOutlined,
} from '@ant-design/icons';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';

export interface ColumnConfig {
  key: string;
  title: string;
  visible: boolean;
  locked?: boolean; // Columns that cannot be hidden (e.g., actions)
  isDefault?: boolean; // Mark as default column
  group?: string; // Group name for categorization
}

interface ColumnSelectorProps {
  columns: ColumnConfig[];
  onChange: (columns: ColumnConfig[]) => void;
  storageKey?: string; // For localStorage persistence
  maxHeight?: number;
}

const ColumnSelector: React.FC<ColumnSelectorProps> = ({
  columns,
  onChange,
  storageKey,
  maxHeight = 400,
}) => {
  const [open, setOpen] = useState(false);
  const [localColumns, setLocalColumns] = useState<ColumnConfig[]>(columns);
  const [searchText, setSearchText] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    if (storageKey) {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const savedColumns: ColumnConfig[] = JSON.parse(saved);
          // Merge with current columns (in case new columns were added)
          const merged = columns.map((col) => {
            const savedCol = savedColumns.find((s) => s.key === col.key);
            return savedCol ? { ...col, visible: savedCol.visible } : col;
          });
          setLocalColumns(merged);
          onChange(merged);
        } catch {
          setLocalColumns(columns);
        }
      }
    }
  }, [storageKey]);

  // Filter columns by search
  const filteredColumns = localColumns.filter((col) =>
    col.title.toLowerCase().includes(searchText.toLowerCase())
  );

  // Group columns
  const defaultColumns = filteredColumns.filter((col) => col.isDefault);
  const additionalColumns = filteredColumns.filter((col) => !col.isDefault);

  // Save to localStorage when columns change
  const saveToStorage = (cols: ColumnConfig[]) => {
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(cols));
    }
  };

  // Handle individual column toggle
  const handleToggle = (key: string, checked: boolean) => {
    const updated = localColumns.map((col) =>
      col.key === key ? { ...col, visible: checked } : col
    );
    setLocalColumns(updated);
    onChange(updated);
    saveToStorage(updated);
  };

  // Handle select all
  const handleSelectAll = () => {
    const updated = localColumns.map((col) => ({
      ...col,
      visible: col.locked ? col.visible : true,
    }));
    setLocalColumns(updated);
    onChange(updated);
    saveToStorage(updated);
  };

  // Handle deselect all (except locked)
  const handleDeselectAll = () => {
    const updated = localColumns.map((col) => ({
      ...col,
      visible: col.locked ? col.visible : false,
    }));
    setLocalColumns(updated);
    onChange(updated);
    saveToStorage(updated);
  };

  // Handle reset to default (only show default columns)
  const handleReset = () => {
    const reset = columns.map((col) => ({ 
      ...col, 
      visible: col.isDefault === true || col.locked === true 
    }));
    setLocalColumns(reset);
    onChange(reset);
    saveToStorage(reset);
  };

  // Count visible columns
  const visibleCount = localColumns.filter((col) => col.visible).length;
  const totalCount = localColumns.length;
  const allSelected = localColumns.every((col) => col.visible || col.locked);
  const someSelected = localColumns.some((col) => col.visible) && !allSelected;

  const content = (
    <div style={{ width: 320 }}>
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--theme-border-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span
          style={{
            color: 'var(--theme-text-primary)',
            fontWeight: 600,
            fontSize: '14px',
          }}
        >
          Manage Columns
        </span>
        <span
          style={{
            color: 'var(--theme-text-tertiary)',
            fontSize: '12px',
            background: 'var(--theme-bg-secondary)',
            padding: '2px 8px',
            borderRadius: '10px',
          }}
        >
          {visibleCount}/{totalCount}
        </span>
      </div>

      {/* Search */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--theme-border-primary)' }}>
        <Input
          placeholder="Search columns..."
          prefix={<SearchOutlined style={{ color: 'var(--theme-text-tertiary)' }} />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
          size="small"
          style={{
            background: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        />
      </div>

      {/* Quick Actions */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--theme-border-primary)',
          display: 'flex',
          gap: '8px',
        }}
      >
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={handleSelectAll}
          disabled={allSelected}
          style={{
            flex: 1,
            fontSize: '12px',
            border: '1px solid var(--theme-border-primary)',
            background: 'var(--theme-bg-secondary)',
            color: 'var(--theme-text-secondary)',
          }}
        >
          Show All
        </Button>
        <Button
          size="small"
          icon={<EyeInvisibleOutlined />}
          onClick={handleDeselectAll}
          style={{
            flex: 1,
            fontSize: '12px',
            border: '1px solid var(--theme-border-primary)',
            background: 'var(--theme-bg-secondary)',
            color: 'var(--theme-text-secondary)',
          }}
        >
          Hide All
        </Button>
        <Button
          size="small"
          icon={<ReloadOutlined />}
          onClick={handleReset}
          style={{
            fontSize: '12px',
            border: '1px solid var(--theme-border-primary)',
            background: 'var(--theme-bg-secondary)',
            color: 'var(--theme-text-secondary)',
          }}
          title="Reset to default columns"
        />
      </div>

      {/* Column List */}
      <div
        style={{
          maxHeight: maxHeight,
          overflowY: 'auto',
        }}
      >
        {/* Default Columns Group */}
        {defaultColumns.length > 0 && (
          <>
            <div
              style={{
                padding: '10px 16px 6px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <StarFilled style={{ color: 'var(--theme-amber-500)', fontSize: '12px' }} />
              <span style={{ 
                color: 'var(--theme-text-tertiary)', 
                fontSize: '11px', 
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                Default Columns
              </span>
            </div>
            {defaultColumns.map((col) => (
              <ColumnItem 
                key={col.key} 
                col={col} 
                onToggle={handleToggle} 
              />
            ))}
          </>
        )}

        {/* Additional Columns Group */}
        {additionalColumns.length > 0 && (
          <>
            <div
              style={{
                padding: '10px 16px 6px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                borderTop: defaultColumns.length > 0 ? '1px solid var(--theme-border-primary)' : 'none',
                marginTop: defaultColumns.length > 0 ? '8px' : 0,
              }}
            >
              <AppstoreOutlined style={{ color: 'var(--theme-blue-500)', fontSize: '12px' }} />
              <span style={{ 
                color: 'var(--theme-text-tertiary)', 
                fontSize: '11px', 
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                Additional Columns
              </span>
            </div>
            {additionalColumns.map((col) => (
              <ColumnItem 
                key={col.key} 
                col={col} 
                onToggle={handleToggle} 
              />
            ))}
          </>
        )}

        {/* No results */}
        {filteredColumns.length === 0 && (
          <div style={{ 
            padding: '24px 16px', 
            textAlign: 'center',
            color: 'var(--theme-text-tertiary)',
            fontSize: '13px',
          }}>
            No columns match "{searchText}"
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div
        style={{
          padding: '10px 16px',
          borderTop: '1px solid var(--theme-border-primary)',
          background: 'var(--theme-bg-secondary)',
          borderRadius: '0 0 8px 8px',
        }}
      >
        <div
          style={{
            fontSize: '11px',
            color: 'var(--theme-text-tertiary)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <PushpinOutlined style={{ fontSize: '10px' }} />
          <span>Pinned columns cannot be hidden</span>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        .column-selector-item:hover {
          background: var(--theme-bg-hover) !important;
        }
        
        .column-selector-item .ant-checkbox-wrapper {
          pointer-events: none;
        }
        
        .column-selector-item .ant-checkbox-inner {
          background: var(--theme-bg-secondary);
          border-color: var(--theme-border-primary);
        }
        
        .column-selector-item .ant-checkbox-checked .ant-checkbox-inner {
          background: var(--theme-emerald-500);
          border-color: var(--theme-emerald-500);
        }
      `}</style>
    </div>
  );

  // Column Item Component
  function ColumnItem({ col, onToggle }: { col: ColumnConfig; onToggle: (key: string, checked: boolean) => void }) {
    return (
      <div
        style={{
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: col.locked ? 'not-allowed' : 'pointer',
          transition: 'background 0.2s ease',
          background: col.visible ? 'transparent' : 'var(--theme-bg-secondary)',
        }}
        className="column-selector-item"
        onClick={() => {
          if (!col.locked) {
            onToggle(col.key, !col.visible);
          }
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Checkbox
            checked={col.visible}
            disabled={col.locked}
            onChange={(e: CheckboxChangeEvent) => {
              e.stopPropagation();
              onToggle(col.key, e.target.checked);
            }}
            style={{ marginRight: 0 }}
          />
          <span
            style={{
              color: col.visible ? 'var(--theme-text-primary)' : 'var(--theme-text-tertiary)',
              fontSize: '13px',
              fontWeight: col.visible ? 500 : 400,
              textDecoration: col.visible ? 'none' : 'line-through',
              opacity: col.locked ? 0.6 : 1,
            }}
          >
            {col.title}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {col.isDefault && !col.locked && (
            <StarFilled style={{ color: 'var(--theme-amber-500)', fontSize: '10px' }} />
          )}
          {col.locked && (
            <PushpinOutlined
              style={{ color: 'var(--theme-emerald-500)', fontSize: '12px' }}
              title="This column is always visible"
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="bottomRight"
      overlayStyle={{
        padding: 0,
      }}
      overlayInnerStyle={{
        padding: 0,
        background: 'var(--theme-bg-card)',
        border: '1px solid var(--theme-border-primary)',
        borderRadius: '8px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
      }}
    >
      <Button
        icon={<ColumnHeightOutlined />}
        style={{
          border: '1px solid var(--theme-border-primary)',
          background: open ? 'var(--theme-emerald-500)' : 'var(--theme-bg-secondary)',
          color: open ? '#fff' : 'var(--theme-text-primary)',
          transition: 'all 0.2s ease',
        }}
      >
        Columns
        {visibleCount < totalCount && (
          <span
            style={{
              marginLeft: '6px',
              background: open ? 'rgba(255,255,255,0.2)' : 'var(--theme-emerald-500)',
              color: '#fff',
              padding: '0 6px',
              borderRadius: '10px',
              fontSize: '11px',
              fontWeight: 600,
            }}
          >
            {visibleCount}
          </span>
        )}
      </Button>
    </Popover>
  );
};

export default ColumnSelector;