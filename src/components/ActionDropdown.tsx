import React, { useEffect } from 'react';
import { Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { Save, X } from 'lucide-react';

interface ActionDropdownProps {
  items: MenuProps['items'];
  buttonText: string;
  buttonType?: 'primary' | 'default' | 'dashed' | 'link' | 'text';
  buttonIcon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  size?: 'small' | 'middle' | 'large';
  
  showSaveButton?: boolean;
  onSave?: () => void;
  saveButtonText?: string;
  saveButtonDisabled?: boolean;
  saveButtonLoading?: boolean;
  
  showCancelButton?: boolean;
  onCancel?: () => void;
}

const ActionDropdown: React.FC<ActionDropdownProps> = ({
  items,
  buttonText,
  buttonType = 'default',
  buttonIcon,
  loading = false,
  disabled = false,
  size = 'middle',
  
  showSaveButton = false,
  onSave,
  saveButtonText = 'Save',
  saveButtonDisabled = false,
  saveButtonLoading = false,
  
  showCancelButton = false,
  onCancel,
}) => {
  
  // ✅ Tambahkan keyboard shortcut Ctrl+S
  useEffect(() => {
    if (!showSaveButton || !onSave || saveButtonDisabled || saveButtonLoading) {
      return; // Jangan aktifkan shortcut jika save button tidak ada/disabled
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S (Windows/Linux) atau Cmd+S (Mac)
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault(); // Prevent browser save dialog
        onSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    
    // Cleanup saat component unmount
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSaveButton, onSave, saveButtonDisabled, saveButtonLoading]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      {showSaveButton && onSave && (
        <button
          onClick={onSave}
          disabled={saveButtonDisabled || saveButtonLoading}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            color: '#fff',
            background: (saveButtonDisabled || saveButtonLoading)
              ? 'var(--theme-text-tertiary)' 
              : 'var(--theme-emerald-500)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: (saveButtonDisabled || saveButtonLoading)
              ? 'not-allowed' 
              : 'pointer',
            opacity: (saveButtonDisabled || saveButtonLoading) ? 0.5 : 1,
            fontSize: '14px',
            fontWeight: 500,
          }}
          className={!(saveButtonDisabled || saveButtonLoading) ? 'theme-hover' : ''}
        >
          <Save className="w-4 h-4" />
          {saveButtonLoading ? 'Saving...' : saveButtonText}
          <span style={{ 
            fontSize: '11px', 
            opacity: 0.7,
            marginLeft: '4px',
            fontWeight: 400
          }}>
            {/* ✅ Tampilkan Cmd+S untuk Mac, Ctrl+S untuk Windows */}
            ({navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? '⌘' : 'Ctrl'}+S)
          </span>
        </button>
      )}

      {showCancelButton && onCancel && (
        <button
          onClick={onCancel}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            color: 'var(--theme-text-secondary)',
            border: '1px solid var(--theme-border-primary)',
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
          }}
          className="theme-hover"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
      )}
      
      <Dropdown menu={{ items }} trigger={['click']}>
        <button
          disabled={disabled || loading}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            background: disabled 
              ? 'var(--theme-bg-tertiary)' 
              : buttonType === 'primary' 
                ? 'var(--theme-emerald-500)' 
                : 'transparent',
            color: disabled 
              ? 'var(--theme-text-tertiary)' 
              : buttonType === 'primary' 
                ? 'white' 
                : 'var(--theme-text-primary)',
            border: buttonType === 'primary' 
              ? 'none' 
              : '1px solid var(--theme-border-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: disabled || loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.5 : 1,
            fontSize: '14px',
            fontWeight: 500,
          }}
          className={!disabled && !loading ? 'theme-hover' : ''}
        >
          {buttonIcon}
          {loading ? 'Processing...' : buttonText}
          <DownOutlined style={{ fontSize: '12px' }} />
        </button>
      </Dropdown>
    </div>
  );
};

export default ActionDropdown;