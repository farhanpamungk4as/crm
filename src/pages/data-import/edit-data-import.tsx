// pages/DataImport/DataImportDetail.tsx

import React, { useState, useEffect } from 'react';
import { ArrowLeft, PlayCircle, StopCircle, RefreshCw, FileText, Clock, CheckCircle, XCircle, Download, Calendar, User } from 'lucide-react';
import { message, Spin, Card, Tag, Progress, Table, Tooltip, Button, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  clearSelectedDataImport,
  startDataImport,
  cancelDataImport,
  fetchJobStatus,
} from '../../store/slices/dataImportSlice';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import Modal from '../../components/Modal';
import type { DataImportLog } from '../../types/dataImport';

dayjs.extend(duration);

const DataImportDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  
  const { loading, error, jobStatus } = useAppSelector((state) => state.dataImport);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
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

  // Initial fetch
  useEffect(() => {
    if (id) {
      dispatch(fetchJobStatus(id));
    }
    return () => {
      dispatch(clearSelectedDataImport());
    };
  }, [id, dispatch]);

  // Poll job status for processing imports
  useEffect(() => {
    const currentJobStatus = id ? jobStatus[id] : null;
    
    if (currentJobStatus && (currentJobStatus.status === 'processing' || currentJobStatus.status === 'pending')) {
      const interval = setInterval(() => {
        if (id) {
          dispatch(fetchJobStatus(id));
        }
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [jobStatus, id, dispatch]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleStartImport = async () => {
    if (!id) return;
    
    try {
      setIsProcessing(true);
      await dispatch(startDataImport(id)).unwrap();
      
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Import Started',
        message: 'Import job has been started successfully and is now processing.',
      });
      
      message.success('Import job started successfully');
      
      dispatch(fetchJobStatus(id));
    } catch (err: any) {
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Start Failed',
        message: 'Failed to start import job.',
        error: err?.message || 'Unexpected error occurred.',
      });
      message.error(err?.message || 'Failed to start import job');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelImport = async () => {
    if (!id) return;
    
    const currentJobStatus = jobStatus[id];
    
    if (!currentJobStatus?.job_id) {
      message.error('Job ID not found');
      return;
    }
    
    try {
      setIsProcessing(true);
      await dispatch(cancelDataImport(currentJobStatus.job_id.toString())).unwrap();
      
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Import Cancelled',
        message: 'Import job has been cancelled successfully.',
      });
      
      message.success('Import job cancelled successfully');
      
      dispatch(fetchJobStatus(id));
    } catch (err: any) {
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Cancel Failed',
        message: 'Failed to cancel import job.',
        error: err?.message || 'Unexpected error occurred.',
      });
      message.error(err?.message || 'Failed to cancel import job');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRefresh = () => {
    if (id) {
      dispatch(fetchJobStatus(id));
    }
  };

  const handleBack = () => {
    navigate('/dashboard/data-import/data-import-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  // Get current job status
  const currentJobStatus = id ? jobStatus[id] : null;

  // Import type config
  const importTypeConfig = {
    quotation: {
      color: '#3b82f6',
      label: 'Quotation Import',
    },
    'e-cash': {
      color: '#10b981',
      label: 'E-Cash Import',
    },
    pjp: {
      color: '#8b5cf6',
      label: 'PJP Import',
    }
  };

  const currentConfig = currentJobStatus?.import_type 
    ? importTypeConfig[currentJobStatus.import_type as keyof typeof importTypeConfig] || { color: '#6b7280', label: currentJobStatus.import_type }
    : { color: '#6b7280', label: 'Unknown' };

  // Safely normalize status
  const statusN = currentJobStatus?.status ? currentJobStatus.status.toString().trim().toLowerCase() : '';

  // Columns for error logs table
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

  

  // Tambahkan ini sebelum return statement (setelah errorLogsColumns)
const getProgressStatus = (): "normal" | "exception" | "active" | "success" => {
  if (statusN === 'failed') return 'exception';
  if (statusN === 'completed') return 'success';
  return 'active';
};

  if (loading && !currentJobStatus) {
    return (
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />
        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'var(--theme-bg-primary)'
          }}>
            <Spin size="large" />
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  if (!currentJobStatus && !loading) {
    return (
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />
        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'var(--theme-bg-primary)',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <XCircle className="w-16 h-16" style={{ color: 'var(--theme-red-500)' }} />
            <h2 style={{ color: 'var(--theme-text-primary)', fontSize: '20px', fontWeight: 600 }}>
              Job Not Found
            </h2>
            <p style={{ color: 'var(--theme-text-secondary)' }}>
              The job with ID "{id}" could not be found.
            </p>
            <Button type="primary" onClick={handleBack}>
              Back to List
            </Button>
          </div>
          <Footer />
        </div>
      </div>
    );
  }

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
                      onClick={handleBack}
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
                        Import Details
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        View and manage import job progress
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                    
                    {currentJobStatus && (currentJobStatus.status === 'pending' || currentJobStatus.status === 'uploaded') && (
                      <Button
                        type="primary"
                        icon={<PlayCircle className="w-4 h-4" />}
                        onClick={handleStartImport}
                        loading={isProcessing}
                        style={{
                          background: 'var(--theme-emerald-500)',
                          borderColor: 'var(--theme-emerald-500)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        Start Import
                      </Button>
                    )}

                    {currentJobStatus && (currentJobStatus.status === 'processing' || currentJobStatus.status === 'pending') && (
                      <Button
                        danger
                        icon={<StopCircle className="w-4 h-4" />}
                        onClick={handleCancelImport}
                        loading={isProcessing}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        Cancel
                      </Button>
                    )}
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
                {/* Vertical Timeline Line */}
                <div style={{
                  position: 'absolute',
                  left: '19px',
                  top: '40px',
                  bottom: '40px',
                  width: '3px',
                  background: `linear-gradient(to bottom, ${currentConfig.color} 0%, ${currentConfig.color} 50%, ${statusN === 'completed' || statusN === 'failed' ? currentConfig.color : 'var(--theme-border-primary)'} 100%)`,
                  zIndex: 0,
                  borderRadius: '3px',
                  boxShadow: `0 0 15px ${currentConfig.color}30`
                }} />

                {/* Import Info Card */}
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
                    background: currentConfig.color,
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    fontWeight: 700,
                    flexShrink: 0,
                    boxShadow: `0 0 25px ${currentConfig.color}50`,
                    border: `4px solid ${currentConfig.color}30`,
                  }}>
                    <FileText className="w-5 h-5" />
                  </div>

                  <Card 
                    style={{ 
                      flex: 1,
                      borderRadius: '20px',
                      border: `2px solid ${currentConfig.color}`,
                      boxShadow: `0 10px 30px ${currentConfig.color}20`,
                    }}
                  >
                    <div style={{ marginBottom: '20px' }}>
                      <h3 style={{ 
                        fontSize: '20px', 
                        fontWeight: 600, 
                        color: currentConfig.color,
                        marginBottom: '6px'
                      }}>
                        Import Information
                      </h3>
                      <p style={{ 
                        fontSize: '14px', 
                        color: 'var(--theme-text-secondary)',
                        margin: 0
                      }}>
                        Job ID: <strong style={{ color: currentConfig.color }}>{currentJobStatus?.job_id}</strong>
                      </p>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '20px',
                      marginBottom: '20px'
                    }}>
                      <div style={{
                        padding: '16px',
                        background: 'var(--theme-bg-tertiary)',
                        borderRadius: '12px',
                        border: '1px solid var(--theme-border-primary)'
                      }}>
                        <div style={{ 
                          fontSize: '12px', 
                          color: 'var(--theme-text-tertiary)',
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <FileText className="w-4 h-4" />
                          Import Type
                        </div>
                        <div style={{ 
                          fontSize: '16px',
                          fontWeight: 600,
                          color: currentConfig.color
                        }}>
                          {currentConfig.label}
                        </div>
                      </div>

                      <div style={{
                        padding: '16px',
                        background: 'var(--theme-bg-tertiary)',
                        borderRadius: '12px',
                        border: '1px solid var(--theme-border-primary)'
                      }}>
                        <div style={{ 
                          fontSize: '12px', 
                          color: 'var(--theme-text-tertiary)',
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <Clock className="w-4 h-4" />
                          Status
                        </div>
                        <div style={{ 
                          fontSize: '16px',
                          fontWeight: 600,
                          color: statusN === 'completed' ? '#10b981' : 
                                 statusN === 'failed' ? '#ef4444' : 
                                 statusN === 'processing' ? '#3b82f6' : 
                                 currentConfig.color,
                          textTransform: 'uppercase'
                        }}>
                          {statusN || 'Unknown'}
                        </div>
                      </div>
                    </div>

                    <div style={{
                      padding: '16px',
                      background: `${currentConfig.color}08`,
                      border: `1px solid ${currentConfig.color}20`,
                      borderRadius: '12px',
                      marginBottom: '20px'
                    }}>
                      <div style={{ 
                        fontSize: '13px', 
                        color: 'var(--theme-text-secondary)',
                        marginBottom: '8px',
                        fontWeight: 500
                      }}>
                        File Name
                      </div>
                      <div style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-primary)',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <Download className="w-4 h-4" style={{ color: currentConfig.color }} />
                        {currentJobStatus?.file_name || 'N/A'}
                      </div>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '16px'
                    }}>
                      <div style={{
                        padding: '16px',
                        background: 'var(--theme-bg-secondary)',
                        borderRadius: '12px',
                        border: '1px solid var(--theme-border-primary)',
                        textAlign: 'center'
                      }}>
                        <div style={{ 
                          fontSize: '11px', 
                          color: 'var(--theme-text-tertiary)',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          Created By
                        </div>
                        <div style={{ 
                          fontSize: '13px',
                          color: 'var(--theme-text-primary)',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}>
                          <User className="w-4 h-4" />
                          {currentJobStatus?.created_by || 'N/A'}
                        </div>
                      </div>

                      <div style={{
                        padding: '16px',
                        background: 'var(--theme-bg-secondary)',
                        borderRadius: '12px',
                        border: '1px solid var(--theme-border-primary)',
                        textAlign: 'center'
                      }}>
                        <div style={{ 
                          fontSize: '11px', 
                          color: 'var(--theme-text-tertiary)',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          Created At
                        </div>
                        <div style={{ 
                          fontSize: '13px',
                          color: 'var(--theme-text-primary)',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}>
                          <Calendar className="w-4 h-4" />
                          {currentJobStatus?.created_at ? dayjs(currentJobStatus.created_at).format('DD MMM YYYY') : 'N/A'}
                        </div>
                      </div>

                      <div style={{
                        padding: '16px',
                        background: 'var(--theme-bg-secondary)',
                        borderRadius: '12px',
                        border: '1px solid var(--theme-border-primary)',
                        textAlign: 'center'
                      }}>
                        <div style={{ 
                          fontSize: '11px', 
                          color: 'var(--theme-text-tertiary)',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          File Size
                        </div>
                        <div style={{ 
                          fontSize: '13px',
                          color: 'var(--theme-text-primary)',
                          fontWeight: 600
                        }}>
                          {currentJobStatus?.file_size ? `${(currentJobStatus.file_size / 1024).toFixed(2)} KB` : 'N/A'}
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Processing Status Card */}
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
                               statusN === 'processing' ? '#3b82f6' : 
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
                    border: statusN === 'completed' ? '4px solid #10b98130' :
                            statusN === 'failed' ? '4px solid #ef444430' :
                            `4px solid ${currentConfig.color}30`,
                    animation: statusN === 'processing' ? 'pulse-ring 2s infinite' : 'none'
                  }}>
                    {statusN === 'completed' ? <CheckCircle className="w-6 h-6" /> : 
                     statusN === 'failed' ? <XCircle className="w-6 h-6" /> : 
                     statusN === 'processing' ? <Spin size="small" style={{ filter: 'invert(1)' }} /> :
                     <Clock className="w-5 h-5" />}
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
                         statusN === 'processing' ? 'Processing your data...' :
                         'Ready to start import'}
                      </p>
                    </div>

                    {currentJobStatus && (statusN === 'processing' || statusN === 'completed') && (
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
                            Progress
                          </span>
                          <span style={{
                            fontSize: '24px',
                            fontWeight: 700,
                            color: statusN === 'completed' ? '#10b981' : currentConfig.color,
                          }}>
                            {currentJobStatus.progress?.percentage || 0}%
                          </span>
                        </div>

                        <Progress 
  percent={currentJobStatus.progress?.percentage || 0} 
  strokeColor={{
    '0%': statusN === 'completed' ? '#10b981' : currentConfig.color,
    '100%': statusN === 'completed' ? '#10b981' : currentConfig.color,
  }}
  strokeWidth={12}
  status={getProgressStatus()}
  style={{ marginBottom: '24px' }}
/>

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
                                  {currentJobStatus.progress.processed_rows} completed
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
                                  {currentJobStatus.progress.failed_rows} failed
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
                                  {currentJobStatus.progress.skipped_rows} skipped
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    )}

                    {currentJobStatus?.error_message && (
                      <div style={{
                        padding: '16px',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '2px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '12px',
                        color: '#ef4444',
                        fontSize: '14px',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        marginBottom: '16px'
                      }}>
                        <XCircle className="w-5 h-5" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                          <div style={{ fontWeight: 600, marginBottom: '4px' }}>Error Message</div>
                          <div style={{ fontSize: '13px' }}>{currentJobStatus.error_message}</div>
                        </div>
                      </div>
                    )}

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
                        Back to Import List
                      </Button>
                    )}
                  </Card>
                </div>

                {/* Error Logs Table - Centered */}
                {currentJobStatus?.logs && currentJobStatus.logs.length > 0 && (
                  <div style={{ 
                    display: 'flex',
                    justifyContent: 'center',
                    width: '100%',
                    position: 'relative',
                    zIndex: 1,
                  }}>
                    <Card
                      style={{ 
                        width: '100%',
                        maxWidth: '1200px',
                        borderRadius: '20px', 
                        border: '2px solid #000000ff',
                        boxShadow: '0 10px 30px #ef444420'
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
                          background: '#000000ff',
                          color: 'white',
                          marginBottom: '16px',
                          boxShadow: '0 0 25px #00000050',
                          border: '4px solid #00000030'
                        }}>
                          <XCircle className="w-7 h-7" />
                        </div>
                        
                        <h3 style={{ 
                          fontSize: '20px', 
                          fontWeight: 600, 
                          color: '#000000ff',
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
              </div>
            </div>
            <Footer />
          </div>
        </div>

        {/* Action Modal */}
        <Modal
          isOpen={modalConfig.isOpen}
          onClose={handleModalClose}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText="OK"
          error={modalConfig.error}
        />
      </div>

      <style>{`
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
      `}</style>
    </ConfigProvider>
  );
};

export default DataImportDetail;