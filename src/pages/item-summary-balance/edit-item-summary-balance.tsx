import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Package } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, ConfigProvider, theme, InputNumber } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchItemSummaryBalanceById, clearSelectedItemSummaryBalance, updateItemSummaryBalance } from '../../store/slices/itemSummaryBalanceSlice';
import type { ItemSummaryBalance } from '../../types/itemSummaryBalance';
import Modal from '../../components/Modal';

const EditItemSummaryBalancePage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedItemSummaryBalance, loading, error } = useAppSelector((state) => state.itemSummaryBalance);
  
  const [isSaving, setIsSaving] = useState(false);
  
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

  useEffect(() => {
    if (id) {
      dispatch(fetchItemSummaryBalanceById(id));
    }
    return () => {
      dispatch(clearSelectedItemSummaryBalance());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (selectedItemSummaryBalance) {
      form.setFieldsValue({
        name: selectedItemSummaryBalance.name || '',
        warehouse_ref: selectedItemSummaryBalance.warehouse_ref || '',
        item_ref: selectedItemSummaryBalance.item_ref || '',
        reserved_qty: selectedItemSummaryBalance.reserved_qty || 0,
        actual_qty: selectedItemSummaryBalance.actual_qty || 0,
        ordered_qty: selectedItemSummaryBalance.ordered_qty || 0,
        requested_qty: selectedItemSummaryBalance.requested_qty || 0,
        planned_qty: selectedItemSummaryBalance.planned_qty || 0,
        projected_qty: selectedItemSummaryBalance.projected_qty || 0,
        uom_ref: selectedItemSummaryBalance.uom_ref || '',
        valuation_rate: selectedItemSummaryBalance.valuation_rate || 0,
        stock_total_value: selectedItemSummaryBalance.stock_total_value || 0,
      });
    }
  }, [selectedItemSummaryBalance, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Calculate stock total value when actual_qty or valuation_rate changes
  const handleQuantityOrRateChange = () => {
    const actualQty = form.getFieldValue('actual_qty') || 0;
    const valuationRate = form.getFieldValue('valuation_rate') || 0;
    const stockTotalValue = actualQty * valuationRate;
    form.setFieldsValue({ stock_total_value: stockTotalValue });
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<ItemSummaryBalance> = {
        name: values.name,
        warehouse_ref: values.warehouse_ref,
        item_ref: values.item_ref,
        reserved_qty: values.reserved_qty || 0,
        actual_qty: values.actual_qty || 0,
        ordered_qty: values.ordered_qty || 0,
        requested_qty: values.requested_qty || 0,
        planned_qty: values.planned_qty || 0,
        projected_qty: values.projected_qty || 0,
        uom_ref: values.uom_ref,
        valuation_rate: values.valuation_rate || 0,
        stock_total_value: values.stock_total_value || 0,
      };
      
      await dispatch(updateItemSummaryBalance({ 
        id: id || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Item Summary Balance Updated Successfully',
        message: `Item Summary Balance "${values.name}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Item Summary Balance updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update Item Summary Balance data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update Item Summary Balance');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/item-summary-balance/item-summary-balance-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  if (loading && !selectedItemSummaryBalance) {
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
                        Edit Item Summary Balance
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update item summary balance information
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        background: 'var(--theme-emerald-500)',
                        color: 'white',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        opacity: isSaving ? 0.5 : 1
                      }}
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '4fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card 
                      title={<span><Package className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Name (ID)"
                            name="name"
                            rules={[{ required: true, message: 'Please input name!' }]}
                          >
                            <Input placeholder="Enter name" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Warehouse Reference"
                            name="warehouse_ref"
                            rules={[{ required: true, message: 'Please input warehouse reference!' }]}
                          >
                            <Input placeholder="Enter warehouse reference" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Item Reference"
                            name="item_ref"
                            rules={[{ required: true, message: 'Please input item reference!' }]}
                          >
                            <Input placeholder="Enter item reference" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="UOM Reference"
                            name="uom_ref"
                            rules={[{ required: true, message: 'Please input UOM reference!' }]}
                          >
                            <Input placeholder="e.g., Pcs, Kg, Box" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Quantity Information */}
                    <Card 
                      title={<span><Package className="w-5 h-5 inline mr-2" />Quantity Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Actual Quantity"
                            name="actual_qty"
                            rules={[{ required: true, message: 'Please input actual quantity!' }]}
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                              onChange={handleQuantityOrRateChange}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Reserved Quantity"
                            name="reserved_qty"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Ordered Quantity"
                            name="ordered_qty"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Requested Quantity"
                            name="requested_qty"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Planned Quantity"
                            name="planned_qty"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Projected Quantity"
                            name="projected_qty"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Valuation Information */}
                    <Card 
                      title={<span><Package className="w-5 h-5 inline mr-2" />Valuation Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Valuation Rate"
                            name="valuation_rate"
                            rules={[{ required: true, message: 'Please input valuation rate!' }]}
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
                              onChange={handleQuantityOrRateChange}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Stock Total Value (Auto-calculated)"
                            name="stock_total_value"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, '')}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Warehouse:</strong> {form.getFieldValue('warehouse_ref') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Item:</strong> {form.getFieldValue('item_ref') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>UOM:</strong> {form.getFieldValue('uom_ref') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Actual Qty:</strong> {form.getFieldValue('actual_qty') || 0}
                      </div>
                      <div>
                        <strong>Stock Value:</strong> Rp {(form.getFieldValue('stock_total_value') || 0).toLocaleString('id-ID')}
                      </div>
                    </div>
                  </Card>

                  {/* Metadata Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Metadata
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedItemSummaryBalance?.created_at ? new Date(selectedItemSummaryBalance.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedItemSummaryBalance?.updated_at ? new Date(selectedItemSummaryBalance.updated_at).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Stock Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Stock Information
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Reserved:</strong> {form.getFieldValue('reserved_qty') || 0}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Ordered:</strong> {form.getFieldValue('ordered_qty') || 0}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Requested:</strong> {form.getFieldValue('requested_qty') || 0}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Planned:</strong> {form.getFieldValue('planned_qty') || 0}
                      </div>
                      <div>
                        <strong>Projected:</strong> {form.getFieldValue('projected_qty') || 0}
                      </div>
                    </div>
                  </Card>
                </div>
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
    </ConfigProvider>
  );
};

export default EditItemSummaryBalancePage;