// pages/DataImport/DataImportAdd.tsx

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Save, X, Upload, FileText, DollarSign, Calendar, Download, CheckCircle, Clock, PlayCircle, XCircle, RefreshCw } from 'lucide-react';
import { message, Spin, Form, Card, Select, ConfigProvider, theme, Upload as AntUpload, Progress, Button, Steps, Table, Tag, Tooltip } from 'antd';
import { InboxOutlined, DownloadOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  uploadQuotationImport,
  uploadECashImport,
  uploadPJPImport,
  downloadQuotationTemplate,
  downloadECashTemplate,
  downloadPJPTemplate,
  startDataImport,
  fetchJobStatus,
} from '../../store/slices/dataImportSlice';
import type { UploadFile } from 'antd';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';
import type { DataImportLog } from '../../types/dataImport';

const { Dragger } = AntUpload;
const { Option } = Select;
const { Step } = Steps;

const DataImportAdd: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { loading, uploadProgress, downloadingTemplate, jobStatus } = useAppSelector((state) => state.dataImport);
  
  const [isSaving, setIsSaving] = useState(false);
  const [selectedImportType, setSelectedImportType] = useState<string>('quotation');
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isStartingImport, setIsStartingImport] = useState(false);
  
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
    payload?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
    payload: undefined,
  });

  // Detect dark mode
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  // Poll job status when job is processing
  useEffect(() => {
    if (!currentJobId) return;

    const currentStatus = jobStatus[currentJobId];
    if (!currentStatus || currentStatus.status === 'completed' || currentStatus.status === 'failed') {
      return;
    }

    const interval = setInterval(() => {
      dispatch(fetchJobStatus(currentJobId));
    }, 2000);

    return () => clearInterval(interval);
  }, [currentJobId, jobStatus, dispatch]);

  const handleUploadFile = async () => {
    try {
      if (fileList.length === 0) {
        message.error('Please select a file to upload');
        return;
      }

      const values = await form.validateFields();
      setIsSaving(true);
      setCurrentStep(1);
      
      const file = fileList[0].originFileObj as File;
      let result;

      if (values.import_type === 'quotation') {
        result = await dispatch(uploadQuotationImport(file)).unwrap();
      } else if (values.import_type === 'e-cash') {
        result = await dispatch(uploadECashImport(file)).unwrap();
      } else if (values.import_type === 'pjp') {
        result = await dispatch(uploadPJPImport(file)).unwrap();
      }

      setCurrentJobId(result?.data?.job_id.toString() || null);
      setCurrentStep(2);
      
      message.success('File uploaded successfully! You can now start the import process.');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Upload Failed',
        message: 'Failed to upload import file.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during upload.',
      });
      message.error(err?.message || 'Failed to upload import file');
      setCurrentStep(0);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartImport = async () => {
    if (!currentJobId) {
      message.error('No job ID available');
      return;
    }

    try {
      setIsStartingImport(true);
      await dispatch(startDataImport(currentJobId)).unwrap();
      setCurrentStep(3);
      message.success('Import process started successfully!');
    } catch (err: any) {
      message.error(err?.message || 'Failed to start import');
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Failed to Start Import',
        message: err?.message || 'An error occurred while starting the import process.',
      });
    } finally {
      setIsStartingImport(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/data-import/data-import-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/data-import/data-import-list');
    }
  };

  const handleImportTypeChange = (value: string) => {
    setSelectedImportType(value);
    form.setFieldsValue({ import_type: value });
    setCurrentStep(0);
    setFileList([]);
    setCurrentJobId(null);
  };

  const handleDownloadTemplate = async () => {
    try {
      if (selectedImportType === 'quotation') {
        await dispatch(downloadQuotationTemplate()).unwrap();
        message.success('Quotation template downloaded successfully');
      } else if (selectedImportType === 'e-cash') {
        await dispatch(downloadECashTemplate()).unwrap();
        message.success('E-Cash template downloaded successfully');
      } else if (selectedImportType === 'pjp') {
        await dispatch(downloadPJPTemplate()).unwrap();
        message.success('PJP template downloaded successfully');
      }
    } catch (err: any) {
      message.error(err?.message || 'Failed to download template');
    }
  };

  const handleFileChange = (info: any) => {
    setFileList(info.fileList);
    if (info.fileList.length > 0) {
      setCurrentStep(0);
    }
  };

  const handleRefresh = () => {
    if (currentJobId) {
      dispatch(fetchJobStatus(currentJobId));
    }
  };

  const importTypeConfig = {
    quotation: {
      icon: <FileText className="w-5 h-5" />,
      label: 'Quotation Import',
      color: '#3b82f6',
      description: 'Upload quotation data in CSV or Excel format',
      acceptedFormats: '.csv, .xlsx, .xls',
      templateName: 'quotation_import_template.csv'
    },
    'e-cash': {
      icon: <DollarSign className="w-5 h-5" />,
      label: 'E-Cash Import',
      color: '#10b981',
      description: 'Upload e-cash transaction data',
      acceptedFormats: '.csv, .xlsx, .xls',
      templateName: 'e-cash_import_template.csv'
    },
    pjp: {
      icon: <Calendar className="w-5 h-5" />,
      label: 'PJP Import',
      color: '#8b5cf6',
      description: 'Upload PJP (Penjualan Jangka Panjang) data',
      acceptedFormats: '.csv, .xlsx, .xls',
      templateName: 'pjp_import_template.csv'
    }
  };

  const currentConfig = importTypeConfig[selectedImportType as keyof typeof importTypeConfig] || importTypeConfig.quotation;

  const currentJobStatus = currentJobId ? jobStatus[currentJobId] : null;

  const normalizeStatus = (s?: string | null) =>
    (s ?? '').toString().trim().toLowerCase();

  const statusN = normalizeStatus(currentJobStatus?.status);

  const isTerminal = statusN === 'completed' || statusN === 'failed' || statusN === 'cancelled';
  const isRunning = statusN === 'processing' || statusN === 'pending' || statusN === 'queued';

  const currentStatus = (currentJobStatus?.status ?? '').toLowerCase();

  const fetchedFinalRef = useRef(false);

  useEffect(() => {
    fetchedFinalRef.current = false;
  }, [currentJobId]);

  useEffect(() => {
    if (currentJobId) dispatch(fetchJobStatus(currentJobId));
  }, [currentJobId, dispatch]);

  useEffect(() => {
    if (!currentJobId) return;

    if (currentStep < 3) return;
    if (isTerminal) return;

    const interval = setInterval(() => {
      dispatch(fetchJobStatus(currentJobId));
    }, 2000);

    return () => clearInterval(interval);
  }, [currentJobId, currentStep, isTerminal, dispatch]);

  useEffect(() => {
    if (!currentJobId) return;
    if (!statusN) return;

    if (statusN === 'processing') {
      setCurrentStep(3);
      return;
    }

    if (statusN === 'completed' || statusN === 'failed' || statusN === 'cancelled') {
      setCurrentStep(4);
    }
  }, [currentJobId, statusN]);

  useEffect(() => {
    if (!currentJobId || !currentStatus) return;

    if (currentStatus === 'processing') {
      setCurrentStep(3);
      return;
    }

    if (currentStatus === 'completed' || currentStatus === 'failed') {
      setCurrentStep(4);

      const hasLogs = (currentJobStatus?.logs?.length ?? 0) > 0;
      if (!hasLogs && !fetchedFinalRef.current) {
        fetchedFinalRef.current = true;
        dispatch(fetchJobStatus(currentJobId));
      }
    }
  }, [currentJobId, currentStatus, currentJobStatus?.logs?.length, dispatch]);

  const errorLogsColumns = [
    {
      title: 'Record Type',
      dataIndex: 'record_type',
      key: 'record_type',
      width: 140,
      render: (v: string) => (
        <span style={{ fontSize: '12px', color: 'var(--theme-text-secondary)' }}>
          {v || '-'}
        </span>
      ),
    },
    {
      title: 'Record Name',
      dataIndex: 'record_name',
      key: 'record_name',
      width: 180,
      render: (v: string) => (
        <span style={{ fontSize: '12px', color: 'var(--theme-text-secondary)' }}>
          {v || '-'}
        </span>
      ),
    },
    {
      title: 'Row',
      dataIndex: 'row_number',
      key: 'row_number',
      width: 80,
      sorter: (a: DataImportLog, b: DataImportLog) => a.row_number - b.row_number,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'error' ? 'red' : 'orange'}>{status}</Tag>
      ),
    },
    {
      title: 'Error Type',
      dataIndex: 'error_type',
      key: 'error_type',
      width: 120,
      render: (type: string) => <Tag color="volcano">{type}</Tag>,
    },
    {
      title: 'Error Message',
      dataIndex: 'error_message',
      key: 'error_message',
      render: (error: string) => (
        <span style={{ color: 'var(--theme-red-500)', fontSize: '12px' }}>
          {error}
        </span>
      ),
    },
    {
      title: 'Row Data',
      dataIndex: 'row_data',
      key: 'row_data',
      render: (data: string) => (
        <Tooltip title={data}>
          <div
            style={{
              maxWidth: '300px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '12px',
              color: 'var(--theme-text-secondary)',
            }}
          >
            {data}
          </div>
        </Tooltip>
      ),
    },
    {
      title: 'Time',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 160,
      render: (time: string) => (
        <span style={{ fontSize: '12px', color: 'var(--theme-text-secondary)' }}>
          {dayjs(time).format('DD MMM YYYY HH:mm:ss')}
        </span>
      ),
      sorter: (a: DataImportLog, b: DataImportLog) =>
        dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
  ];

    const getLogsTheme = () => {
    const logs = currentJobStatus?.logs ?? [];
    const hasError = logs.some(l => (l.status || '').toLowerCase() === 'error');
    const hasWarning = logs.some(l => (l.status || '').toLowerCase() === 'warning');
    const hasSkipped = logs.some(l => (l.status || '').toLowerCase() === 'skipped');

    // kalau job failed tapi log tidak selalu error, tetap kasih warna "danger" utk status job
    if (statusN === 'failed' || hasError) {
      return { color: '#ef4444', border: '#ef4444', shadow: '#ef444420', iconBg: '#ef4444', icon: <XCircle className="w-7 h-7" /> };
    }

    // warning / skipped => amber
    if (hasWarning || hasSkipped) {
      return { color: '#f59e0b', border: '#f59e0b', shadow: '#f59e0b20', iconBg: '#f59e0b', icon: <Clock className="w-7 h-7" /> };
    }

    // selain itu (info/completed) => pakai warna import type (currentConfig.color)
    return { color: currentConfig.color, border: currentConfig.color, shadow: `${currentConfig.color}20`, iconBg: currentConfig.color, icon: <FileText className="w-7 h-7" /> };
  };

  const logsTheme = getLogsTheme();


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
          colorTextSecondary: '#8b949e',
          colorTextTertiary: '#6e7681',
          colorBgLayout: '#0d1117',
        } : undefined,
      }}
    >
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />

        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />

          <div style={{ flex: 1, background: 'var(--theme-bg-primary)' }}>
            {/* Header */}
            <div className="theme-bg-secondary border-b theme-border sticky top-0 z-10">
              <div style={{ padding: '16px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                      onClick={handleCancel}
                      className="p-2 theme-hover rounded-lg theme-text-secondary hover:theme-text-primary"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h1 style={{ 
                        fontSize: '24px', 
                        fontWeight: 600,
                        color: 'var(--theme-text-primary)',
                        marginBottom: '4px'
                      }}>
                        Upload Data Import
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Upload and process import file step by step
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {currentStep >= 3 && (
                      <Button
                        icon={<RefreshCw className="w-4 h-4" />}
                        onClick={handleRefresh}
                        loading={loading}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        Refresh
                      </Button>
                    )}
                    <button
                      onClick={handleCancel}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        color: 'var(--theme-text-secondary)',
                        border: '1px solid var(--theme-border-primary)',
                        background: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                      className="theme-hover"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '40px 24px' }}>
              <div style={{ 
                maxWidth: '900px',
                margin: '0 auto',
                position: 'relative'
              }}>
                {/* Vertical Timeline Line with Gradient */}
                <div style={{
                  position: 'absolute',
                  left: '19px',
                  top: '40px',
                  bottom: '40px',
                  width: '3px',
                  background: 'linear-gradient(to bottom, ' + 
                    `${currentStep >= 1 ? currentConfig.color : 'var(--theme-border-primary)'} 0%, ` +
                    `${currentStep >= 1 ? currentConfig.color : 'var(--theme-border-primary)'} 25%, ` +
                    `${currentStep >= 2 ? currentConfig.color : 'var(--theme-border-primary)'} 25%, ` +
                    `${currentStep >= 2 ? currentConfig.color : 'var(--theme-border-primary)'} 50%, ` +
                    `${currentStep >= 3 ? currentConfig.color : 'var(--theme-border-primary)'} 50%, ` +
                    `${currentStep >= 3 ? currentConfig.color : 'var(--theme-border-primary)'} 75%, ` +
                    `${currentStep >= 4 ? currentConfig.color : 'var(--theme-border-primary)'} 75%, ` +
                    `${currentStep >= 4 ? currentConfig.color : 'var(--theme-border-primary)'} 100%)`,
                  zIndex: 0,
                  borderRadius: '3px',
                  boxShadow: currentStep > 0 ? `0 0 15px ${currentConfig.color}30` : 'none'
                }}>
                  {/* Animated traveling dot */}
                  {currentStep > 0 && currentStep < 4 && (
                    <div style={{
                      position: 'absolute',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: currentConfig.color,
                      left: '-3.5px',
                      top: `${(currentStep / 4) * 100}%`,
                      animation: 'pulse-dot 2s infinite',
                      boxShadow: `0 0 15px ${currentConfig.color}, 0 0 30px ${currentConfig.color}60`
                    }} />
                  )}
                </div>

                <Form form={form} layout="vertical" initialValues={{ import_type: 'quotation' }}>
                  {/* Step 1: Import Type Selection */}
                  <div style={{ 
                    display: 'flex', 
                    gap: '24px', 
                    marginBottom: '48px',
                    position: 'relative',
                    zIndex: 1
                  }}>
                    {/* Step Number Circle */}
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: currentStep >= 1 ? currentConfig.color : 
                                  currentStep === 0 ? currentConfig.color : 'var(--theme-bg-tertiary)',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                      fontWeight: 700,
                      flexShrink: 0,
                      boxShadow: currentStep >= 0 ? `0 0 25px ${currentConfig.color}50` : 'none',
                      transition: 'all 0.4s ease',
                      border: `4px solid ${currentStep >= 0 ? currentConfig.color + '30' : 'var(--theme-border-primary)'}`,
                      transform: currentStep === 0 ? 'scale(1.05)' : 'scale(1)'
                    }}>
                      {currentStep > 0 ? <CheckCircle className="w-5 h-5" /> : '1'}
                    </div>

                    {/* Card Content */}
                    <Card 
                      style={{ 
                        flex: 1,
                        borderRadius: '20px',
                        border: currentStep === 0 ? `2px solid ${currentConfig.color}` : `1px solid var(--theme-border-primary)`,
                        boxShadow: currentStep === 0 ? `0 10px 30px ${currentConfig.color}20` : 'var(--theme-shadow-sm)',
                        transition: 'all 0.4s ease',
                        transform: currentStep === 0 ? 'translateY(-2px)' : 'translateY(0)'
                      }}
                    >
                      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <h3 style={{ 
                            fontSize: '20px', 
                            fontWeight: 600, 
                            color: currentConfig.color,
                            marginBottom: '6px'
                          }}>
                            Select Import Type
                          </h3>
                          <p style={{ 
                            fontSize: '14px', 
                            color: 'var(--theme-text-secondary)',
                            margin: 0
                          }}>
                            Choose the type of data you want to import
                          </p>
                        </div>
                        <Button
                          type="primary"
                          icon={<DownloadOutlined />}
                          onClick={handleDownloadTemplate}
                          loading={downloadingTemplate}
                          style={{
                            background: currentConfig.color,
                            borderColor: currentConfig.color,
                            borderRadius: '10px',
                            height: '38px',
                            fontWeight: 500
                          }}
                        >
                          Download Template
                        </Button>
                      </div>

                      <Form.Item
                        name="import_type"
                        rules={[{ required: true, message: 'Please select import type!' }]}
                      >
                        <Select 
                          size="large"
                          onChange={handleImportTypeChange}
                          placeholder="Select import type"
                          style={{ borderRadius: '12px' }}
                        >
                          <Option value="quotation">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <FileText className="w-5 h-5" style={{ color: '#3b82f6' }} />
                              <span style={{ fontWeight: 500 }}>Quotation Import</span>
                            </div>
                          </Option>
                          <Option value="e-cash">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <DollarSign className="w-5 h-5" style={{ color: '#10b981' }} />
                              <span style={{ fontWeight: 500 }}>E-Cash Import</span>
                            </div>
                          </Option>
                          <Option value="pjp">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <Calendar className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                              <span style={{ fontWeight: 500 }}>PJP Import</span>
                            </div>
                          </Option>
                        </Select>
                      </Form.Item>

                      <div style={{
                        padding: '16px',
                        background: `${currentConfig.color}08`,
                        border: `1px solid ${currentConfig.color}20`,
                        borderRadius: '12px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {currentConfig.icon}
                          <p style={{ 
                            fontSize: '14px', 
                            color: 'var(--theme-text-secondary)',
                            margin: 0,
                            fontWeight: 500
                          }}>
                            {currentConfig.description}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Step 2: File Upload */}
                  <div style={{ 
                    display: 'flex', 
                    gap: '24px', 
                    marginBottom: '48px',
                    position: 'relative',
                    zIndex: 1
                  }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: currentStep >= 2 ? currentConfig.color : 
                                  currentStep === 1 ? currentConfig.color : 'var(--theme-bg-tertiary)',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                      fontWeight: 700,
                      flexShrink: 0,
                      boxShadow: currentStep >= 1 ? `0 0 25px ${currentConfig.color}50` : 'none',
                      transition: 'all 0.4s ease',
                      border: `4px solid ${currentStep >= 1 ? currentConfig.color + '30' : 'var(--theme-border-primary)'}`,
                      transform: currentStep === 1 ? 'scale(1.05)' : 'scale(1)'
                    }}>
                      {currentStep > 1 ? <CheckCircle className="w-5 h-5" /> : '2'}
                    </div>

                    <Card 
                      style={{ 
                        flex: 1,
                        borderRadius: '20px',
                        border: currentStep === 1 ? `2px solid ${currentConfig.color}` : `1px solid var(--theme-border-primary)`,
                        boxShadow: currentStep === 1 ? `0 10px 30px ${currentConfig.color}20` : 'var(--theme-shadow-sm)',
                        transition: 'all 0.4s ease',
                        transform: currentStep === 1 ? 'translateY(-2px)' : 'translateY(0)',
                        opacity: currentStep < 0 ? 0.5 : 1
                      }}
                    >
                      <div style={{ marginBottom: '20px' }}>
                        <h3 style={{ 
                          fontSize: '20px', 
                          fontWeight: 600, 
                          color: currentStep >= 1 ? currentConfig.color : 'var(--theme-text-secondary)',
                          marginBottom: '6px'
                        }}>
                          Upload File
                        </h3>
                        <p style={{ 
                          fontSize: '14px', 
                          color: 'var(--theme-text-secondary)',
                          margin: 0
                        }}>
                          Drag and drop your file or click to browse
                        </p>
                      </div>

                      <Dragger
                        fileList={fileList}
                        onChange={handleFileChange}
                        beforeUpload={() => false}
                        maxCount={1}
                        accept={currentConfig.acceptedFormats}
                        disabled={currentStep >= 2}
                        style={{
                          background: 'var(--theme-bg-secondary)',
                          border: `2px dashed ${currentStep === 1 ? currentConfig.color : 'var(--theme-border-primary)'}`,
                          borderRadius: '16px',
                          padding: '24px',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        <p className="ant-upload-drag-icon">
                          <InboxOutlined style={{ fontSize: '56px', color: currentConfig.color }} />
                        </p>
                        <p className="ant-upload-text" style={{ 
                          color: 'var(--theme-text-primary)', 
                          fontSize: '18px', 
                          fontWeight: 600,
                          marginTop: '12px'
                        }}>
                          Click or drag file to upload
                        </p>
                        <p className="ant-upload-hint" style={{ 
                          color: 'var(--theme-text-secondary)', 
                          fontSize: '14px',
                          marginTop: '8px'
                        }}>
                          Supported formats: {currentConfig.acceptedFormats}
                        </p>
                      </Dragger>

                      {fileList.length > 0 && currentStep === 0 && (
                        <Button
                          type="primary"
                          size="large"
                          icon={<Upload className="w-5 h-5" />}
                          onClick={handleUploadFile}
                          loading={isSaving}
                          block
                          style={{
                            marginTop: '20px',
                            height: '52px',
                            background: currentConfig.color,
                            borderColor: currentConfig.color,
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: 600
                          }}
                        >
                          {isSaving ? 'Uploading...' : 'Upload File to Server'}
                        </Button>
                      )}

                      {uploadProgress > 0 && uploadProgress < 100 && (
                        <div style={{ marginTop: '20px' }}>
                          <Progress 
                            percent={uploadProgress} 
                            strokeColor={{
                              '0%': currentConfig.color,
                              '100%': currentConfig.color,
                            }}
                            strokeWidth={10}
                            status="active"
                          />
                        </div>
                      )}

                      {fileList.length > 0 && currentStep >= 1 && (
                        <div style={{
                          marginTop: '20px',
                          padding: '16px',
                          background: `${currentConfig.color}08`,
                          border: `1px solid ${currentConfig.color}20`,
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px'
                        }}>
                          <CheckCircle style={{ color: currentConfig.color }} className="w-5 h-5" />
                          <div>
                            <p style={{ 
                              margin: 0, 
                              fontWeight: 600,
                              color: 'var(--theme-text-primary)',
                              fontSize: '14px'
                            }}>
                              {fileList[0].name}
                            </p>
                            <p style={{ 
                              margin: 0, 
                              fontSize: '12px',
                              color: 'var(--theme-text-secondary)'
                            }}>
                              {(fileList[0].size! / 1024).toFixed(2)} KB
                            </p>
                          </div>
                        </div>
                      )}
                    </Card>
                  </div>

                  {/* Step 3: Start Import */}
                  {currentStep >= 2 && (
                    <div style={{ 
                      display: 'flex', 
                      gap: '24px', 
                      marginBottom: '48px',
                      position: 'relative',
                      zIndex: 1
                    }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        background: currentStep >= 3 ? currentConfig.color : 
                                    currentStep === 2 ? currentConfig.color : 'var(--theme-bg-tertiary)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        fontWeight: 700,
                        flexShrink: 0,
                        boxShadow: currentStep >= 2 ? `0 0 25px ${currentConfig.color}50` : 'none',
                        transition: 'all 0.4s ease',
                        border: `4px solid ${currentStep >= 2 ? currentConfig.color + '30' : 'var(--theme-border-primary)'}`,
                        transform: currentStep === 2 ? 'scale(1.05)' : 'scale(1)'
                      }}>
                        {currentStep > 2 ? <CheckCircle className="w-5 h-5" /> : '3'}
                      </div>

                      <Card 
                        style={{ 
                          flex: 1,
                          borderRadius: '20px',
                          border: currentStep === 2 ? `2px solid ${currentConfig.color}` : `1px solid var(--theme-border-primary)`,
                          boxShadow: currentStep === 2 ? `0 10px 30px ${currentConfig.color}20` : 'var(--theme-shadow-sm)',
                          transition: 'all 0.4s ease',
                          transform: currentStep === 2 ? 'translateY(-2px)' : 'translateY(0)'
                        }}
                      >
                        <div style={{ marginBottom: '20px' }}>
                          <h3 style={{ 
                            fontSize: '20px', 
                            fontWeight: 600, 
                            color: currentConfig.color,
                            marginBottom: '6px'
                          }}>
                            Start Import Process
                          </h3>
                          <p style={{ 
                            fontSize: '14px', 
                            color: 'var(--theme-text-secondary)',
                            margin: 0
                          }}>
                            Ready to process your data
                          </p>
                        </div>

                        <div style={{
                          padding: '20px',
                          background: `${currentConfig.color}08`,
                          border: `1px solid ${currentConfig.color}20`,
                          borderRadius: '12px',
                          marginBottom: '20px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <CheckCircle style={{ color: currentConfig.color }} className="w-5 h-5" />
                            <p style={{ 
                              fontSize: '15px', 
                              color: 'var(--theme-text-primary)',
                              margin: 0,
                              fontWeight: 600
                            }}>
                              File uploaded successfully!
                            </p>
                          </div>
                          <p style={{ 
                            fontSize: '13px', 
                            color: 'var(--theme-text-secondary)',
                            margin: '4px 0 0 37px'
                          }}>
                            Job ID: <strong style={{ color: currentConfig.color }}>{currentJobId}</strong>
                          </p>
                        </div>

                        {currentStep === 2 && (
                          <Button
                            type="primary"
                            size="large"
                            icon={<PlayCircle className="w-5 h-5" />}
                            onClick={handleStartImport}
                            loading={isStartingImport}
                            block
                            style={{
                              height: '52px',
                              background: currentConfig.color,
                              borderColor: currentConfig.color,
                              borderRadius: '12px',
                              fontSize: '16px',
                              fontWeight: 600
                            }}
                          >
                            {isStartingImport ? 'Starting Import...' : 'Start Import Process'}
                          </Button>
                        )}
                      </Card>
                    </div>
                  )}

                  {/* Step 4: Processing Status */}
                  {currentStep >= 3 && currentJobStatus && (
                    <div style={{ 
                      display: 'flex', 
                      gap: '24px', 
                      marginBottom: '48px',
                      position: 'relative',
                      zIndex: 1
                    }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        background: statusN === 'completed' ? '#10b981' : 
                                   statusN === 'failed' ? '#ef4444' : 
                                   currentConfig.color,
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        fontWeight: 700,
                        flexShrink: 0,
                        boxShadow: statusN === 'completed' ? '0 0 25px #10b98150' :
                                   statusN === 'failed' ? '0 0 25px #ef444450' :
                                   `0 0 25px ${currentConfig.color}50`,
                        transition: 'all 0.4s ease',
                        border: statusN === 'completed' ? '4px solid #10b98130' :
                                statusN === 'failed' ? '4px solid #ef444430' :
                                `4px solid ${currentConfig.color}30`,
                        animation: statusN === 'processing' ? 'pulse-ring 2s infinite' : 'none'
                      }}>
                        {statusN === 'completed' ? <CheckCircle className="w-6 h-6" /> : 
                         statusN === 'failed' ? <XCircle className="w-6 h-6" /> : 
                         <Spin size="small" style={{ filter: 'invert(1)' }} />}
                      </div>

                      <Card 
                        style={{ 
                          flex: 1,
                          borderRadius: '20px',
                          border: statusN === 'completed' ? '2px solid #10b981' :
                                  statusN === 'failed' ? '2px solid #ef4444' :
                                  `2px solid ${currentConfig.color}`,
                          boxShadow: statusN === 'completed' ? '0 10px 30px #10b98120' :
                                     statusN === 'failed' ? '0 10px 30px #ef444420' :
                                     `0 10px 30px ${currentConfig.color}20`,
                          transition: 'all 0.4s ease'
                        }}
                      >
                        <div style={{ marginBottom: '20px' }}>
                          <h3 style={{ 
                            fontSize: '20px', 
                            fontWeight: 600, 
                            color: statusN === 'completed' ? '#10b981' :
                                   statusN === 'failed' ? '#ef4444' :
                                   currentConfig.color,
                            marginBottom: '6px'
                          }}>
                            Processing Status
                          </h3>
                          <p style={{ 
                            fontSize: '14px', 
                            color: 'var(--theme-text-secondary)',
                            margin: 0
                          }}>
                            {statusN === 'completed' ? 'Import completed successfully' :
                             statusN === 'failed' ? 'Import process failed' :
                             'Processing your data...'}
                          </p>
                        </div>

                        <div style={{
                          padding: '24px',
                          background: 'var(--theme-bg-tertiary)',
                          borderRadius: '16px',
                          marginBottom: '20px'
                        }}>
                          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ 
                              fontSize: '16px', 
                              color: 'var(--theme-text-primary)',
                              fontWeight: 600
                            }}>
                              Status
                            </span>
                            <span style={{
                              fontSize: '16px',
                              fontWeight: 700,
                              color: statusN === 'completed' ? '#10b981' : 
                                     statusN === 'failed' ? '#ef4444' : 
                                     currentConfig.color,
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              {statusN}
                            </span>
                          </div>

                          <Progress 
                            percent={currentJobStatus.progress?.percentage || 0} 
                            strokeColor={{
                              '0%': statusN === 'completed' ? '#10b981' : 
                                    statusN === 'failed' ? '#ef4444' : 
                                    currentConfig.color,
                              '100%': statusN === 'completed' ? '#10b981' : 
                                      statusN === 'failed' ? '#ef4444' : 
                                      currentConfig.color,
                            }}
                            strokeWidth={12}
                            status={statusN === 'failed' ? 'exception' : 'active'}
                            style={{ marginBottom: '24px' }}
                          />

                          {/* Statistics in natural paragraph style */}
                          <div style={{
                            padding: '20px',
                            background: 'var(--theme-bg-secondary)',
                            borderRadius: '12px',
                            border: '1px solid var(--theme-border-primary)',
                            lineHeight: '1.8'
                          }}>
                            <p style={{ 
                              margin: 0, 
                              fontSize: '15px',
                              color: 'var(--theme-text-primary)'
                            }}>
                              Processing <span style={{ 
                                fontWeight: 700,
                                fontSize: '24px',
                                color: 'var(--theme-text-primary)',
                                display: 'inline-block',
                                margin: '0 4px'
                              }}>{currentJobStatus.progress?.total_rows || 0}</span> total rows
                              {(currentJobStatus.progress?.processed_rows || 0) > 0 && (
                                <>
                                  {' • '}
                                  <span style={{ 
                                    fontWeight: 600,
                                    color: currentConfig.color 
                                  }}>
                                    {currentJobStatus.progress?.processed_rows || 0} completed
                                  </span>
                                </>
                              )}
                              {(currentJobStatus.progress?.failed_rows || 0) > 0 && (
                                <>
                                  {' • '}
                                  <span style={{ 
                                    fontWeight: 600,
                                    color: '#ef4444'
                                  }}>
                                    {currentJobStatus.progress?.failed_rows || 0} failed
                                  </span>
                                </>
                              )}
                              {(currentJobStatus.progress?.skipped_rows || 0) > 0 && (
                                <>
                                  {' • '}
                                  <span style={{ 
                                    fontWeight: 600,
                                    color: '#f59e0b'
                                  }}>
                                    {currentJobStatus.progress?.skipped_rows || 0} skipped
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        {statusN === 'completed' && (
                          <Button
                            type="primary"
                            size="large"
                            icon={<CheckCircle className="w-5 h-5" />}
                            onClick={() => navigate('/dashboard/data-import/data-import-list')}
                            block
                            style={{
                              height: '52px',
                              background: '#10b981',
                              borderColor: '#10b981',
                              borderRadius: '12px',
                              fontSize: '16px',
                              fontWeight: 600
                            }}
                          >
                            View Import List
                          </Button>
                        )}

                        {statusN === 'failed' && (
                          <div style={{
                            padding: '16px',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '2px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '12px',
                            color: '#ef4444',
                            fontSize: '14px',
                            fontWeight: 500,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                          }}>
                            <XCircle className="w-5 h-5" />
                            Import failed. Please check the error logs below for more details.
                          </div>
                        )}
                      </Card>
                    </div>
                  )}

                  {/* Error Logs Table */}
                  {/* Error Logs Table - Centered Version */}
{currentStep === 4 && currentJobStatus && 
 (statusN === 'completed' || statusN === 'failed') && 
 currentJobStatus.logs && currentJobStatus.logs.length > 0 && (
  <div style={{ 
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
    position: 'relative',
    zIndex: 1,
    marginTop: '48px'
  }}>
    <Card
      style={{ 
        width: '100%',
        maxWidth: '1200px',
        borderRadius: '20px', 
        border: `2px solid ${logsTheme.border}`,
        boxShadow: `0 10px 30px ${logsTheme.shadow}`
      }}
    >
      <div style={{ marginBottom: '20px', textAlign: 'center' }}>
        <div style={{ 
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: logsTheme.iconBg,
          color: 'white',
          marginBottom: '16px',
          boxShadow: `0 0 25px ${logsTheme.color}50`,
          border: `4px solid ${logsTheme.color}30`
        }}>
          <XCircle className="w-7 h-7" />
        </div>
        
        <h3 style={{ 
          fontSize: '20px', 
          fontWeight: 600, 
          color: '#ef4444',
          marginBottom: '6px'
        }}>
          Data Import Logs
        </h3>
        <p style={{ 
          fontSize: '14px', 
          color: 'var(--theme-text-secondary)',
          margin: 0
        }}>
          {currentJobStatus.logs.length} log(s) found during import
        </p>
      </div>

      <div style={{ 
        maxHeight: '500px', 
        overflow: 'auto',
        borderRadius: '12px',
        border: '1px solid var(--theme-border-primary)'
      }}>
        <Table
          dataSource={currentJobStatus.logs}
          columns={errorLogsColumns}
          pagination={{ 
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} errors`
          }}
          size="small"
          rowKey="id"
          scroll={{ x: 'max-content' }}
        />
      </div>
    </Card>
  </div>
)}
                </Form>
              </div>
            </div>
            <Footer />
          </div>
        </div>

        {/* Success/Error Modal */}
        <Modal
          isOpen={modalConfig.isOpen}
          onClose={handleModalClose}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText="OK"
          error={modalConfig.error}
          payload={modalConfig.payload}
        />
      </div>

      <style>{`
        @keyframes pulse-dot {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.3);
          }
        }

        @keyframes pulse-ring {
          0% {
            box-shadow: 0 0 0 0 currentColor;
          }
          50% {
            box-shadow: 0 0 0 10px transparent;
          }
          100% {
            box-shadow: 0 0 0 0 transparent;
          }
        }

        .ant-upload-drag {
          transition: all 0.3s ease !important;
        }

        .ant-upload-drag:hover {
          border-color: ${currentConfig.color} !important;
        }

        .ant-select-selector {
          border-radius: 12px !important;
          height: 42px !important;
          display: flex !important;
          align-items: center !important;
        }

        .ant-progress-text {
          font-weight: 600 !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default DataImportAdd;