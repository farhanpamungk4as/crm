import React, { useState, useEffect } from 'react';
import { ArrowLeft, FileText, User, Globe, Calendar, Activity } from 'lucide-react';
import { message, Spin, Row, Col, Card, ConfigProvider, theme, Tag, Descriptions } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchActivityLogById, clearSelectedActivityLog } from '../../store/slices/activityLogSlice';
import JsonViewer from "../../components/JsonViewer";

const ViewActivityLogPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  
  const { selectedActivityLog, loading, error } = useAppSelector((state) => state.activityLog);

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

  useEffect(() => {
    if (id) {
      dispatch(fetchActivityLogById(id));
    }
    return () => {
      dispatch(clearSelectedActivityLog());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleBack = () => {
    navigate('/dashboard/activity-log/activity-log-list');
  };

  // Helper function to get status color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success':
        return 'success';
      case 'failed':
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Helper function to get action color
  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
      case 'add':
        return 'success';
      case 'update':
      case 'edit':
        return 'processing';
      case 'delete':
      case 'remove':
        return 'error';
      case 'view':
      case 'read':
        return 'default';
      case 'login':
        return 'cyan';
      case 'logout':
        return 'purple';
      default:
        return 'default';
    }
  };

  // Helper function to get method color
  const getMethodColor = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'blue';
      case 'POST':
        return 'green';
      case 'PUT':
      case 'PATCH':
        return 'orange';
      case 'DELETE':
        return 'red';
      default:
        return 'default';
    }
  };

  if (loading && !selectedActivityLog) {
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

  if (!selectedActivityLog) {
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
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                Activity Log Not Found
              </h2>
              <p style={{ color: 'var(--theme-text-secondary)', marginBottom: '16px' }}>
                The activity log you're looking for doesn't exist.
              </p>
              <button
                onClick={handleBack}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: 'var(--theme-emerald-500)',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Back to List
              </button>
            </div>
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                        <h1 style={{ 
                          fontSize: '24px', 
                          fontWeight: 600,
                          color: 'var(--theme-text-primary)',
                          margin: 0
                        }}>
                          Activity Log Details
                        </h1>
                        <Tag color={getStatusColor(selectedActivityLog.status)}>
                          {selectedActivityLog.status.toUpperCase()}
                        </Tag>
                        <Tag color={getActionColor(selectedActivityLog.action)}>
                          {selectedActivityLog.action}
                        </Tag>
                      </div>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)',
                        margin: 0
                      }}>
                        View activity log information (read-only)
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={handleBack}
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
                      <ArrowLeft className="w-4 h-4" />
                      Back to List
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '2fr 1fr',
                gap: '24px',
                maxWidth: '1400px',
                margin: '0 auto'
              }}>
                {/* Main Content Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Basic Information */}
                  <Card 
                    title={<span><Activity className="w-5 h-5 inline mr-2" />Activity Information</span>}
                    style={{ borderRadius: '12px' }}
                  >
                    <Descriptions bordered column={2} size="small">
                      <Descriptions.Item label="ID" span={2}>
                        <code style={{ 
                          padding: '2px 8px', 
                          background: 'var(--theme-bg-tertiary)', 
                          borderRadius: '4px',
                          fontSize: '13px'
                        }}>
                          {selectedActivityLog.id}
                        </code>
                      </Descriptions.Item>
                      <Descriptions.Item label="Action">
                        <Tag color={getActionColor(selectedActivityLog.action)}>
                          {selectedActivityLog.action}
                        </Tag>
                      </Descriptions.Item>
                      <Descriptions.Item label="Status">
                        <Tag color={getStatusColor(selectedActivityLog.status)}>
                          {selectedActivityLog.status.toUpperCase()}
                        </Tag>
                      </Descriptions.Item>
                      <Descriptions.Item label="Module" span={2}>
                        {selectedActivityLog.module}
                      </Descriptions.Item>
                      <Descriptions.Item label="Record ID" span={2}>
                        {selectedActivityLog.record_id || 'N/A'}
                      </Descriptions.Item>
                      <Descriptions.Item label="Description" span={2}>
                        {selectedActivityLog.description}
                      </Descriptions.Item>
                      <Descriptions.Item label="Timestamp" span={2}>
                        {new Date(selectedActivityLog.created_at).toLocaleString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>

                  {/* User Information */}
                  <Card 
                    title={<span><User className="w-5 h-5 inline mr-2" />User Information</span>}
                    style={{ borderRadius: '12px' }}
                  >
                    <Descriptions bordered column={2} size="small">
                      <Descriptions.Item label="User ID">
                        {selectedActivityLog.user_id || 'N/A'}
                      </Descriptions.Item>
                      <Descriptions.Item label="User Name">
                        <strong>{selectedActivityLog.user_name || 'N/A'}</strong>
                      </Descriptions.Item>
                      <Descriptions.Item label="User Role" span={2}>
                        {selectedActivityLog.user_role ? (
                          <Tag color="blue">{selectedActivityLog.user_role}</Tag>
                        ) : 'N/A'}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>

                  {/* Request Information */}
                  <Card 
                    title={<span><Globe className="w-5 h-5 inline mr-2" />Request Information</span>}
                    style={{ borderRadius: '12px' }}
                  >
                    <Descriptions bordered column={1} size="small">
                      <Descriptions.Item label="HTTP Method">
                        <Tag color={getMethodColor(selectedActivityLog.request_method)}>
                          {selectedActivityLog.request_method}
                        </Tag>
                      </Descriptions.Item>
                      <Descriptions.Item label="Request URL">
                        <code style={{ 
                          padding: '4px 8px', 
                          background: 'var(--theme-bg-tertiary)', 
                          borderRadius: '4px',
                          fontSize: '12px',
                          wordBreak: 'break-all'
                        }}>
                          {selectedActivityLog.request_url}
                        </code>
                      </Descriptions.Item>
                      <Descriptions.Item label="IP Address">
                        <code style={{ 
                          padding: '4px 8px', 
                          background: 'var(--theme-bg-tertiary)', 
                          borderRadius: '4px',
                          fontSize: '13px'
                        }}>
                          {selectedActivityLog.ip_address}
                        </code>
                      </Descriptions.Item>
                      <Descriptions.Item label="User Agent">
                        <div style={{ fontSize: '12px', wordBreak: 'break-word' }}>
                          {selectedActivityLog.user_agent}
                        </div>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>

                  {/* Data Changes */}
                  {(selectedActivityLog.old_values || selectedActivityLog.new_values) && (
                    <Card 
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Data Changes</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        {selectedActivityLog.old_values && (
                          <Col span={12}>
                            <h4 style={{ 
                              fontSize: '14px', 
                              fontWeight: 600, 
                              color: 'var(--theme-text-primary)', 
                              marginBottom: '12px' 
                            }}>
                              Old Values
                            </h4>
                            <div style={{ 
                              background: 'var(--theme-bg-tertiary)', 
                              padding: '12px', 
                              borderRadius: '8px',
                              maxHeight: '400px',
                              overflow: 'auto'
                            }}>
                             <JsonViewer
  data={
    typeof selectedActivityLog.old_values === "string"
      ? JSON.parse(selectedActivityLog.old_values)
      : selectedActivityLog.old_values
  }
  collapsed={false}
  dark={isDark}
  fontSize="12px"
/>

                            </div>
                          </Col>
                        )}
                        {selectedActivityLog.new_values && (
                          <Col span={selectedActivityLog.old_values ? 12 : 24}>
                            <h4 style={{ 
                              fontSize: '14px', 
                              fontWeight: 600, 
                              color: 'var(--theme-text-primary)', 
                              marginBottom: '12px' 
                            }}>
                              New Values
                            </h4>
                            <div style={{ 
                              background: 'var(--theme-bg-tertiary)', 
                              padding: '12px', 
                              borderRadius: '8px',
                              maxHeight: '400px',
                              overflow: 'auto'
                            }}>
<JsonViewer
  data={
    typeof selectedActivityLog.new_values === "string"
      ? JSON.parse(selectedActivityLog.new_values)
      : selectedActivityLog.new_values
  }
  collapsed={false}
  dark={isDark}
  fontSize="12px"
/>

                            </div>
                          </Col>
                        )}
                      </Row>
                    </Card>
                  )}
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Quick Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Quick Info
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '4px' }}>
                          Action
                        </div>
                        <Tag color={getActionColor(selectedActivityLog.action)}>
                          {selectedActivityLog.action}
                        </Tag>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '4px' }}>
                          Status
                        </div>
                        <Tag color={getStatusColor(selectedActivityLog.status)}>
                          {selectedActivityLog.status.toUpperCase()}
                        </Tag>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '4px' }}>
                          Module
                        </div>
                        <div>{selectedActivityLog.module}</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '4px' }}>
                          User
                        </div>
                        <div>{selectedActivityLog.user_name || 'N/A'}</div>
                      </div>
                    </div>
                  </Card>

                  {/* Timestamp Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      <Calendar className="w-4 h-4 inline mr-2" />
                      Timestamp
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Date:</strong> {new Date(selectedActivityLog.created_at).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Time:</strong> {new Date(selectedActivityLog.created_at).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </div>
                      <div>
                        <strong>Timezone:</strong> {Intl.DateTimeFormat().resolvedOptions().timeZone}
                      </div>
                    </div>
                  </Card>

                  {/* Technical Details Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Technical Details
                    </h3>
                    <div style={{ fontSize: '11px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Method:</strong>{' '}
                        <Tag color={getMethodColor(selectedActivityLog.request_method)} style={{ fontSize: '10px' }}>
                          {selectedActivityLog.request_method}
                        </Tag>
                      </div>
                      <div style={{ marginBottom: '8px', wordBreak: 'break-all' }}>
                        <strong>IP:</strong> {selectedActivityLog.ip_address}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Record ID:</strong> {selectedActivityLog.record_id || 'N/A'}
                      </div>
                      <div>
                        <strong>User ID:</strong> {selectedActivityLog.user_id || 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Note Card */}
                  <Card style={{ borderRadius: '12px', borderColor: 'var(--theme-warning)' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-warning)', marginBottom: '8px' }}>
                      ℹ️ Information
                    </h3>
                    <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', margin: 0, lineHeight: '1.6' }}>
                      Activity logs are read-only records of system activities. They cannot be modified or deleted to maintain audit trail integrity.
                    </p>
                  </Card>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default ViewActivityLogPage;