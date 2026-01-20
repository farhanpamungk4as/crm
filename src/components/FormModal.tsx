import React from 'react';
import { Modal, Button, ConfigProvider, theme, Upload, message } from 'antd';
import { X, Download, Upload as UploadIcon } from 'lucide-react';
import type { UploadProps } from 'antd';

interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  title: string;
  children: React.ReactNode;
  saveButtonText?: string;
  cancelButtonText?: string;
  width?: number;
  loading?: boolean;
  isDark?: boolean;
  // ✅ NEW: Download & Upload props
  showDownload?: boolean;
  showUpload?: boolean;
  onDownload?: () => void;
  onUpload?: (file: File) => void;
  downloadButtonText?: string;
  uploadButtonText?: string;
  acceptedFileTypes?: string;
  downloadLoading?: boolean;
  uploadLoading?: boolean;
}

const FormModal: React.FC<FormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  title,
  children,
  saveButtonText = 'Save',
  cancelButtonText = 'Cancel',
  width = 600,
  loading = false,
  isDark = false,
  // ✅ NEW: Download & Upload defaults
  showDownload = false,
  showUpload = false,
  onDownload,
  onUpload,
  downloadButtonText = 'Download Template',
  uploadButtonText = 'Upload File',
  acceptedFileTypes = '.xlsx,.xls,.csv',
  downloadLoading = false,
  uploadLoading = false,
}) => {
  
  // ✅ Handle file upload
  const uploadProps: UploadProps = {
    name: 'file',
    accept: acceptedFileTypes,
    beforeUpload: (file) => {
      // Validate file type
      const isValidType = acceptedFileTypes.split(',').some(type => 
        file.name.toLowerCase().endsWith(type.trim())
      );
      
      if (!isValidType) {
        message.error(`Please upload a valid file (${acceptedFileTypes})`);
        return Upload.LIST_IGNORE;
      }

      // Validate file size (max 10MB)
      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isLt10M) {
        message.error('File must be smaller than 10MB!');
        return Upload.LIST_IGNORE;
      }

      // Call onUpload callback
      if (onUpload) {
        onUpload(file);
      }

      // Prevent default upload behavior
      return false;
    },
    showUploadList: false,
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: isDark ? {
          colorPrimary: '#3fb950',
          colorBgContainer: '#161b22',
          colorBgElevated: '#161b22',
          colorBorder: '#30363d',
          colorText: '#e6edf3',
        } : undefined,
      }}
    >
      <Modal
        title={
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            paddingRight: '24px'
          }}>
            <span style={{ fontSize: '18px', fontWeight: 600 }}>{title}</span>
            
            {/* ✅ NEW: Download & Upload buttons in header */}
            {(showDownload || showUpload) && (
              <div style={{ display: 'flex', gap: '8px' }}>
                {showDownload && onDownload && (
                  <Button
                    type="default"
                    icon={<Download className="w-4 h-4" />}
                    onClick={onDownload}
                    loading={downloadLoading}
                    size="small"
                  >
                    {downloadButtonText}
                  </Button>
                )}
                
                {showUpload && onUpload && (
                  <Upload {...uploadProps}>
                    <Button
                      type="default"
                      icon={<UploadIcon className="w-4 h-4" />}
                      loading={uploadLoading}
                      size="small"
                    >
                      {uploadButtonText}
                    </Button>
                  </Upload>
                )}
              </div>
            )}
          </div>
        }
        open={isOpen}
        onCancel={onClose}
        width={width}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button onClick={onClose} disabled={loading}>
              {cancelButtonText}
            </Button>
            <Button type="primary" onClick={onSave} loading={loading}>
              {saveButtonText}
            </Button>
          </div>
        }
        closeIcon={<X className="w-5 h-5" />}
        destroyOnClose
      >
        <div style={{ padding: '16px 0' }}>
          {children}
        </div>
      </Modal>
    </ConfigProvider>
  );
};

export default FormModal;