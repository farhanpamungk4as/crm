import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, FileText, ShoppingCart, Tag, DollarSign, Building2 } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber, DatePicker, TimePicker, Switch } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchInvoicePrincipalByName, clearSelectedInvoicePrincipal, updateInvoicePrincipal } from '../../store/slices/invoicePrincipalSlice';
import { fetchCustomers } from '../../store/slices/customerSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { fetchItems } from '../../store/slices/itemSlice';
import type { InvoicePrincipal, InvoicePrincipalItem, InvoicePrincipalPromotion } from '../../types/invoicePrincipal';
import type { Customer } from '../../types/customer';
import type { Branch } from '../../types/branch';
import type { Division } from '../../types/division';
import type { Item } from '../../types/item';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import dayjs from 'dayjs';

const EditInvoicePrincipalPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedInvoicePrincipal, loading, error } = useAppSelector((state) => state.invoicePrincipal);
  const { customers, loading: customersLoading } = useAppSelector((state) => state.customer);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { divisions, loading: divisionsLoading } = useAppSelector((state) => state.division);
  const { items, loading: itemsLoading } = useAppSelector((state) => state.item);
  
  const [isSaving, setIsSaving] = useState(false);
  const [invoiceItems, setInvoiceItems] = useState<InvoicePrincipalItem[]>([]);
  const [promotions, setPromotions] = useState<InvoicePrincipalPromotion[]>([]);
  
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemForm] = Form.useForm();
  
  const [isEditingPromotion, setIsEditingPromotion] = useState(false);
  const [editingPromotionIndex, setEditingPromotionIndex] = useState<number | null>(null);
  const [promotionForm] = Form.useForm();
  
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

  useEffect(() => {
    // Fetch all required data
    dispatch(fetchCustomers({ limit: 1000 }));
    dispatch(fetchBranches({ limit: 1000 }));
    dispatch(fetchDivisions({ limit: 1000 }));
    dispatch(fetchItems({ limit: 1000 }));
  }, [dispatch]);

  useEffect(() => {
    if (id) {
      dispatch(fetchInvoicePrincipalByName(id));
    }
    return () => {
      dispatch(clearSelectedInvoicePrincipal());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (selectedInvoicePrincipal) {
      form.setFieldsValue({
        name: selectedInvoicePrincipal.name || '',
        reference_id_principal_app: selectedInvoicePrincipal.reference_id_principal_app || '',
        delivery_note_ref: selectedInvoicePrincipal.delivery_note_ref || '',
        sales_invoice_ref: selectedInvoicePrincipal.sales_invoice_ref || '',
        sales_order_ref: selectedInvoicePrincipal.sales_order_ref || '',
        customer_ref: selectedInvoicePrincipal.customer_ref || '',
        customer_name: selectedInvoicePrincipal.customer_name || '',
        posting_date: selectedInvoicePrincipal.posting_date ? dayjs(selectedInvoicePrincipal.posting_date) : null,
        posting_time: selectedInvoicePrincipal.posting_time ? dayjs(selectedInvoicePrincipal.posting_time, 'HH:mm:ss') : null,
        branch_code: selectedInvoicePrincipal.branch_code || '',
        branch_ref: selectedInvoicePrincipal.branch_ref || '',
        division_ref: selectedInvoicePrincipal.division_ref || '',
        is_creating_sales_invoice: selectedInvoicePrincipal.is_creating_sales_invoice || 0,
        is_synchronizing_to_erp: selectedInvoicePrincipal.is_synchronizing_to_erp || 0,
        is_synchronized_to_erp: selectedInvoicePrincipal.is_synchronized_to_erp || 0,
        is_reconciliation_in_progress: selectedInvoicePrincipal.is_reconciliation_in_progress || 0,
        sales_invoice_match_status: selectedInvoicePrincipal.sales_invoice_match_status || '',
      });

      if (selectedInvoicePrincipal.items && Array.isArray(selectedInvoicePrincipal.items)) {
        setInvoiceItems(selectedInvoicePrincipal.items);
      }
      
      if (selectedInvoicePrincipal.promotions && Array.isArray(selectedInvoicePrincipal.promotions)) {
        setPromotions(selectedInvoicePrincipal.promotions);
      }
    }
  }, [selectedInvoicePrincipal, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Calculate totals
  const calculateTotals = () => {
    const grossTotal = invoiceItems.reduce((sum, item) => sum + (item.amount || 0), 0);
    const total = grossTotal;
    const totalTaxesAndCharges = 0; // Calculate based on your tax logic
    const grandTotal = total + totalTaxesAndCharges;

    return {
      grossTotal,
      total,
      totalTaxesAndCharges,
      grandTotal,
    };
  };

  const totals = calculateTotals();

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<InvoicePrincipal> = {
        name: values.name,
        reference_id_principal_app: values.reference_id_principal_app,
        delivery_note_ref: values.delivery_note_ref,
        sales_invoice_ref: values.sales_invoice_ref,
        sales_order_ref: values.sales_order_ref,
        customer_ref: values.customer_ref,
        customer_name: values.customer_name,
        posting_date: values.posting_date ? dayjs(values.posting_date).format('YYYY-MM-DD') : '',
        posting_time: values.posting_time ? dayjs(values.posting_time).format('HH:mm:ss') : '',
        branch_code: values.branch_code,
        branch_ref: values.branch_ref,
        division_ref: values.division_ref,
        gross_total: totals.grossTotal,
        total: totals.total,
        total_taxes_and_charges: totals.totalTaxesAndCharges,
        grand_total: totals.grandTotal,
        is_creating_sales_invoice: values.is_creating_sales_invoice ? 1 : 0,
        is_synchronizing_to_erp: values.is_synchronizing_to_erp ? 1 : 0,
        is_synchronized_to_erp: values.is_synchronized_to_erp ? 1 : 0,
        is_reconciliation_in_progress: values.is_reconciliation_in_progress ? 1 : 0,
        sales_invoice_match_status: values.sales_invoice_match_status,
        updated_at: new Date().toISOString(),
        items: invoiceItems,
        promotions: promotions,
      };
      
      await dispatch(updateInvoicePrincipal({ 
        name: selectedInvoicePrincipal?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Invoice Principal Updated Successfully',
        message: `Invoice Principal "${values.name}" has been updated successfully.`,
      });
      
      message.success('Invoice principal updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update invoice principal data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update invoice principal');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/invoice-principal/invoice-principal-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  // Handle customer change
  const handleCustomerChange = (customerCode: string) => {
    const customer = customers.find((c: Customer) => c.name === customerCode);
    if (customer) {
      form.setFieldsValue({
        customer_name: customer.customer,
      });
    }
  };

  // Handle branch change
  const handleBranchChange = (branchCode: string) => {
    const branch = branches.find((b: Branch) => b.code === branchCode);
    if (branch) {
      form.setFieldsValue({
        branch_ref: branch.name,
      });
    }
  };

  // Item handlers
  const handleAddItem = () => {
    itemForm.resetFields();
    itemForm.setFieldsValue({
      qty: 1,
      is_free_item: 0,
      discount_percentage: 0,
      discount_amount: 0,
      qty_lvl_1: 0,
      qty_lvl_2: 0,
      qty_lvl_3: 0,
      conv_lvl_1: 1,
      conv_lvl_2: 1,
      conv_lvl_3: 1,
      is_matched_with_sales_invoice: 0,
    });
    setEditingItemIndex(null);
    setIsEditingItem(true);
  };

  const handleEditItem = (index: number) => {
    const item = invoiceItems[index];
    itemForm.setFieldsValue(item);
    setEditingItemIndex(index);
    setIsEditingItem(true);
  };

  const handleDeleteItem = (index: number) => {
    const newItems = invoiceItems.filter((_, i) => i !== index);
    setInvoiceItems(newItems);
    message.success('Item deleted successfully');
  };

  const handleItemSelect = (itemCode: string) => {
    const item = items.find((i: Item) => i.item_code === itemCode);
    if (item) {
      itemForm.setFieldsValue({
        item_name: item.item_name,
        item_group: item.item_group,
        uom: item.stock_uom,
      });
    }
  };

  const handleSaveItem = async () => {
    try {
      const values = await itemForm.validateFields();
      
      const qty = values.qty || 0;
      const rate = values.rate || 0;
      const discountPercentage = values.discount_percentage || 0;
      const discountAmount = values.discount_amount || 0;
      
      const totalDiscountAmount = discountAmount + (rate * discountPercentage / 100);
      const priceAfterDiscount = rate - totalDiscountAmount;
      const amount = qty * priceAfterDiscount;
      
      const itemData: InvoicePrincipalItem = {
        ...values,
        amount: amount,
        is_free_item: values.is_free_item ? 1 : 0,
        is_matched_with_sales_invoice: values.is_matched_with_sales_invoice ? 1 : 0,
        invoice_principal_ref: selectedInvoicePrincipal?.name || name || '',
      };
      
      if (editingItemIndex !== null) {
        const newItems = [...invoiceItems];
        newItems[editingItemIndex] = itemData;
        setInvoiceItems(newItems);
        message.success('Item updated successfully');
      } else {
        setInvoiceItems([...invoiceItems, itemData]);
        message.success('Item added successfully');
      }
      
      setIsEditingItem(false);
      itemForm.resetFields();
      setEditingItemIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelItem = () => {
    setIsEditingItem(false);
    itemForm.resetFields();
    setEditingItemIndex(null);
  };

  // Promotion handlers
  const handleAddPromotion = () => {
    promotionForm.resetFields();
    promotionForm.setFieldsValue({
      same_item: 0,
      min_qty: 0,
      max_qty: 0,
      min_amount: 0,
      max_amount: 0,
      rate: 0,
      discount_percentage: 0,
      discount_amount: 0,
      free_qty: 0,
      multiple_of_qty: 0,
    });
    setEditingPromotionIndex(null);
    setIsEditingPromotion(true);
  };

  const handleEditPromotion = (index: number) => {
    const promotion = promotions[index];
    promotionForm.setFieldsValue(promotion);
    setEditingPromotionIndex(index);
    setIsEditingPromotion(true);
  };

  const handleDeletePromotion = (index: number) => {
    const newPromotions = promotions.filter((_, i) => i !== index);
    setPromotions(newPromotions);
    message.success('Promotion deleted successfully');
  };

  const handleSavePromotion = async () => {
    try {
      const values = await promotionForm.validateFields();
      
      const promotionData: InvoicePrincipalPromotion = {
        ...values,
        same_item: values.same_item ? 1 : 0,
        invoice_principal_ref: selectedInvoicePrincipal?.name || name || '',
      };
      
      if (editingPromotionIndex !== null) {
        const newPromotions = [...promotions];
        newPromotions[editingPromotionIndex] = promotionData;
        setPromotions(newPromotions);
        message.success('Promotion updated successfully');
      } else {
        setPromotions([...promotions, promotionData]);
        message.success('Promotion added successfully');
      }
      
      setIsEditingPromotion(false);
      promotionForm.resetFields();
      setEditingPromotionIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelPromotion = () => {
    setIsEditingPromotion(false);
    promotionForm.resetFields();
    setEditingPromotionIndex(null);
  };

  const itemColumns = [
    {
      title: 'Item Code',
      dataIndex: 'item_ref',
      key: 'item_ref',
    },
    {
      title: 'Item Name',
      dataIndex: 'item_name',
      key: 'item_name',
    },
    {
      title: 'Quantity',
      dataIndex: 'qty',
      key: 'qty',
    },
    {
      title: 'UOM',
      dataIndex: 'uom',
      key: 'uom',
    },
    {
      title: 'Rate',
      dataIndex: 'rate',
      key: 'rate',
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditItem(index)}
            size="small"
          />
          <Popconfirm
            title="Delete item"
            description="Are you sure to delete this item?"
            onConfirm={() => handleDeleteItem(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const promotionColumns = [
    {
      title: 'Promotional Scheme',
      dataIndex: 'promotional_scheme',
      key: 'promotional_scheme',
    },
    {
      title: 'Applied On',
      dataIndex: 'applied_on',
      key: 'applied_on',
    },
    {
      title: 'Item Code',
      dataIndex: 'item_ref',
      key: 'item_ref',
    },
    {
      title: 'Discount %',
      dataIndex: 'discount_percentage',
      key: 'discount_percentage',
      render: (value: number) => `${value || 0}%`,
    },
    {
      title: 'Free Qty',
      dataIndex: 'free_qty',
      key: 'free_qty',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditPromotion(index)}
            size="small"
          />
          <Popconfirm
            title="Delete promotion"
            description="Are you sure to delete this promotion?"
            onConfirm={() => handleDeletePromotion(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading && !selectedInvoicePrincipal) {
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
                        Edit Invoice Principal
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update invoice principal information and items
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
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Name"
                            name="name"
                            rules={[{ required: true, message: 'Please input name!' }]}
                          >
                            <Input placeholder="Enter name" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Reference ID Principal App" 
                            name="reference_id_principal_app"
                            rules={[{ required: true, message: 'Please input reference ID!' }]}
                          >
                            <Input placeholder="Enter reference ID" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Customer" 
                            name="customer_ref"
                            rules={[{ required: true, message: 'Please select customer!' }]}
                          >
                            <Select 
                              placeholder="Select customer" 
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={customersLoading}
                              onChange={handleCustomerChange}
                              filterOption={(input, option) =>
                                (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                              }
                            >
                              {customers.map((customer: Customer) => (
                                <Select.Option key={customer.name} value={customer.name}>
                                  {customer.customer} ({customer.name})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Posting Date"
                            name="posting_date"
                            rules={[{ required: true, message: 'Please select posting date!' }]}
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Posting Time" 
                            name="posting_time"
                            rules={[{ required: true, message: 'Please select posting time!' }]}
                          >
                            <TimePicker style={{ width: '100%' }} size="large" format="HH:mm:ss" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Branch & Division */}
                    <Card 
                      title={<span><Building2 className="w-5 h-5 inline mr-2" />Branch & Division</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Branch Code" 
                            name="branch_code"
                            rules={[{ required: true, message: 'Please select branch!' }]}
                          >
                            <Select 
                              placeholder="Select branch" 
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={branchesLoading}
                              onChange={handleBranchChange}
                              filterOption={(input, option) =>
                                (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                              }
                            >
                              {branches.map((branch: Branch) => (
                                <Select.Option key={branch.code} value={branch.code}>
                                  {branch.name} ({branch.code})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Division" 
                            name="division_ref"
                            rules={[{ required: true, message: 'Please select division!' }]}
                          >
                            <Select 
                              placeholder="Select division" 
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={divisionsLoading}
                              filterOption={(input, option) =>
                                (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                              }
                            >
                              {divisions.map((division: Division) => (
                                <Select.Option key={division.name} value={division.name}>
                                  {division.division_name || division.name} ({division.division_code})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* References */}
                    <Card 
                      title={<span><Tag className="w-5 h-5 inline mr-2" />Document References</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Delivery Note Reference" 
                            name="delivery_note_ref"
                          >
                            <Input placeholder="Enter delivery note reference" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Sales Invoice Reference" 
                            name="sales_invoice_ref"
                          >
                            <Input placeholder="Enter sales invoice reference" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Sales Order Reference" 
                            name="sales_order_ref"
                          >
                            <Input placeholder="Enter sales order reference" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Status Flags */}
                    <Card 
                      title={<span><DollarSign className="w-5 h-5 inline mr-2" />Status & Synchronization</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Sales Invoice Match Status" 
                            name="sales_invoice_match_status"
                            rules={[{ required: true, message: 'Please select status!' }]}
                          >
                            <Select placeholder="Select status" size="large">
                              <Select.Option value="Matched">Matched</Select.Option>
                              <Select.Option value="Unmatched">Unmatched</Select.Option>
                              <Select.Option value="Partial">Partial</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Is Creating Sales Invoice"
                            name="is_creating_sales_invoice"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Is Synchronizing to ERP"
                            name="is_synchronizing_to_erp"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Is Synchronized to ERP"
                            name="is_synchronized_to_erp"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Is Reconciliation in Progress"
                            name="is_reconciliation_in_progress"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>

                  {/* Items Section */}
                  <Card 
                    title={<span><ShoppingCart className="w-5 h-5 inline mr-2" />Invoice Items</span>}
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddItem}
                      >
                        Add Item
                      </Button>
                    }
                  >
                    <Table 
                      columns={itemColumns} 
                      dataSource={invoiceItems}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No items added yet. Click "Add Item" to create one.' }}
                      scroll={{ x: 'max-content' }}
                    />
                  </Card>

                  {/* Promotions Section */}
                  <Card 
                    title={<span><Tag className="w-5 h-5 inline mr-2" />Promotions</span>}
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddPromotion}
                      >
                        Add Promotion
                      </Button>
                    }
                  >
                    <Table 
                      columns={promotionColumns} 
                      dataSource={promotions}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No promotions added yet. Click "Add Promotion" to create one.' }}
                      scroll={{ x: 'max-content' }}
                    />
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Financial Summary
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Gross Total</span>}
                      value={totals.grossTotal}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total</span>}
                      value={totals.total}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Taxes & Charges</span>}
                      value={totals.totalTaxesAndCharges}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Grand Total</span>}
                      value={totals.grandTotal}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '20px', fontWeight: 600 }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  {/* Details Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Details
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Items:</strong> {invoiceItems.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Promotions:</strong> {promotions.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Customer:</strong> {selectedInvoicePrincipal?.customer_name || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Branch:</strong> {selectedInvoicePrincipal?.branch_code || 'N/A'}
                      </div>
                      <div>
                        <strong>Match Status:</strong> {selectedInvoicePrincipal?.sales_invoice_match_status || 'N/A'}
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
                        <strong>Created:</strong> {selectedInvoicePrincipal?.created_at ? new Date(selectedInvoicePrincipal.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedInvoicePrincipal?.updated_at ? new Date(selectedInvoicePrincipal.updated_at).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Update invoice principal information. All changes will be saved when you click "Save Changes".
                    </p>
                    <button style={{
                      fontSize: '14px',
                      color: 'var(--theme-emerald-500)',
                      fontWeight: 500,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0
                    }}>
                      View Documentation →
                    </button>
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
        />

        {/* Item Form Modal */}
        <FormModal     
          isOpen={isEditingItem}
          onClose={handleCancelItem}
          onSave={handleSaveItem}
          title={editingItemIndex !== null ? 'Edit Item' : 'Add Item'}
          saveButtonText={editingItemIndex !== null ? 'Update Item' : 'Add Item'}
          width={900}
          loading={false}
          isDark={isDark}
        >
          <Form form={itemForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Item"
                  name="item_ref"
                  rules={[{ required: true, message: 'Please select item!' }]}
                >
                  <Select
                    placeholder="Select item"
                    showSearch
                    optionFilterProp="children"
                    loading={itemsLoading}
                    onChange={handleItemSelect}
                    filterOption={(input, option) =>
                      (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {items.map((item: Item) => (
                      <Select.Option key={item.item_code} value={item.item_code}>
                        {item.item_name} ({item.item_code})
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Item Description"
                  name="item_description"
                >
                  <Input placeholder="Enter description" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Quantity"
                  name="qty"
                  rules={[{ required: true, message: 'Please input quantity!' }]}
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="UOM"
                  name="uom"
                  rules={[{ required: true, message: 'Please input UOM!' }]}
                >
                  <Input placeholder="Enter UOM" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Rate"
                  name="rate"
                  rules={[{ required: true, message: 'Please input rate!' }]}
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Discount Percentage (%)"
                  name="discount_percentage"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    max={100}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Discount Amount"
                  name="discount_amount"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Price List Rate"
                  name="price_list_rate"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="SFA Reference Number"
                  name="sfa_reference_number"
                >
                  <Input placeholder="Enter SFA reference" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Against Sales Order"
                  name="against_sales_order"
                >
                  <Input placeholder="Enter sales order reference" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Is Free Item"
                  name="is_free_item"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>

        {/* Promotion Form Modal */}
        <FormModal     
          isOpen={isEditingPromotion}
          onClose={handleCancelPromotion}
          onSave={handleSavePromotion}
          title={editingPromotionIndex !== null ? 'Edit Promotion' : 'Add Promotion'}
          saveButtonText={editingPromotionIndex !== null ? 'Update Promotion' : 'Add Promotion'}
          width={900}
          loading={false}
          isDark={isDark}
        >
          <Form form={promotionForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Promotional Scheme"
                  name="promotional_scheme"
                  rules={[{ required: true, message: 'Please input promotional scheme!' }]}
                >
                  <Input placeholder="Enter promotional scheme" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Promotion Expense Account"
                  name="promotion_expense_account"
                  rules={[{ required: true, message: 'Please input expense account!' }]}
                >
                  <Input placeholder="Enter expense account" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Applied On"
                  name="applied_on"
                  rules={[{ required: true, message: 'Please select applied on!' }]}
                >
                  <Select placeholder="Select applied on">
                    <Select.Option value="Item Code">Item Code</Select.Option>
                    <Select.Option value="Item Group">Item Group</Select.Option>
                    <Select.Option value="Brand">Brand</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Item Code"
                  name="item_ref"
                  rules={[{ required: true, message: 'Please input item code!' }]}
                >
                  <Input placeholder="Enter item code" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Price or Product Discount"
                  name="price_or_product_discount"
                  rules={[{ required: true, message: 'Please select discount type!' }]}
                >
                  <Select placeholder="Select discount type">
                    <Select.Option value="Price">Price</Select.Option>
                    <Select.Option value="Product">Product</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Currency"
                  name="currency"
                  rules={[{ required: true, message: 'Please input currency!' }]}
                >
                  <Input placeholder="e.g., IDR" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Min Quantity"
                  name="min_qty"
                  rules={[{ required: true, message: 'Please input min quantity!' }]}
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Max Quantity"
                  name="max_qty"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="UOM"
                  name="uom"
                  rules={[{ required: true, message: 'Please input UOM!' }]}
                >
                  <Input placeholder="Enter UOM" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Min Amount"
                  name="min_amount"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Max Amount"
                  name="max_amount"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Discount Percentage (%)"
                  name="discount_percentage"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    max={100}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Discount Amount"
                  name="discount_amount"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Free Quantity"
                  name="free_qty"
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Priority"
                  name="priority"
                >
                  <Input placeholder="Enter priority" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Same Item"
                  name="same_item"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default EditInvoicePrincipalPage;