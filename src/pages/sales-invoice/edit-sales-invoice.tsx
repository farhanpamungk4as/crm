import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, FileText, ShoppingCart, DollarSign, Calendar, History } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber, DatePicker, TimePicker } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, CopyOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchSalesInvoiceByName, clearSelectedSalesInvoice, updateSalesInvoice, createSalesInvoice } from '../../store/slices/salesInvoiceSlice';  
import { fetchCustomers } from '../../store/slices/customerSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchItems } from '../../store/slices/itemSlice';
import type { SalesInvoice, SalesInvoiceItem, SalesInvoicePjpHistory } from '../../types/salesInvoice';
import type { Customer } from '../../types/customer';
import type { Branch } from '../../types/branch';
import type { Item } from '../../types/item';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import dayjs from 'dayjs';
import ActionDropdown from '../../components/ActionDropdown';
import type { MenuProps } from 'antd';

const EditSalesInvoicePage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedSalesInvoice, loading, error } = useAppSelector((state) => state.salesInvoice);
  const { customers, loading: customersLoading } = useAppSelector((state) => state.customer);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { items, loading: itemsLoading } = useAppSelector((state) => state.item);
  
  const [isSaving, setIsSaving] = useState(false);
  const [invoiceItems, setInvoiceItems] = useState<SalesInvoiceItem[]>([]);
  const [pjpHistories, setPjpHistories] = useState<SalesInvoicePjpHistory[]>([]);
  
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemForm] = Form.useForm();
  
  const [isEditingPjp, setIsEditingPjp] = useState(false);
  const [editingPjpIndex, setEditingPjpIndex] = useState<number | null>(null);
  const [pjpForm] = Form.useForm();
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);
const [originalInvoiceName, setOriginalInvoiceName] = useState('');
  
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
    dispatch(fetchItems({ limit: 1000 }));
  }, [dispatch]);

  useEffect(() => {
    if (name) {
      dispatch(fetchSalesInvoiceByName(name));
    }
    return () => {
      dispatch(clearSelectedSalesInvoice());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedSalesInvoice) {
      form.setFieldsValue({
        name: selectedSalesInvoice.name || '',
        customer: selectedSalesInvoice.customer || '',
        customer_name: selectedSalesInvoice.customer_name || '',
        branch: selectedSalesInvoice.branch || '',
        posting_date: selectedSalesInvoice.posting_date ? dayjs(selectedSalesInvoice.posting_date) : null,
        posting_time: selectedSalesInvoice.posting_time ? dayjs(selectedSalesInvoice.posting_time, 'HH:mm:ss') : null,
        due_date: selectedSalesInvoice.due_date ? dayjs(selectedSalesInvoice.due_date) : null,
        status: selectedSalesInvoice.status || '',
        is_return: selectedSalesInvoice.is_return || 0,
        taxes_and_charges: selectedSalesInvoice.taxes_and_charges || '',
        total_advance: selectedSalesInvoice.total_advance || 0,
        discount_amount: selectedSalesInvoice.discount_amount || 0,
        rounding_adjustment: selectedSalesInvoice.rounding_adjustment || 0,
      });

      if (selectedSalesInvoice.items && Array.isArray(selectedSalesInvoice.items)) {
        setInvoiceItems(selectedSalesInvoice.items);
      }
      
      if (selectedSalesInvoice.pjp_histories && Array.isArray(selectedSalesInvoice.pjp_histories)) {
        setPjpHistories(selectedSalesInvoice.pjp_histories);
      }
    }
  }, [selectedSalesInvoice, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Calculate totals
  const calculateTotals = () => {
    const totalQty = invoiceItems.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    const total = invoiceItems.reduce((sum, item) => sum + (item.amount || 0), 0);
    const taxesAndChargesRate = 0; // You might want to get this from form or API
    const baseTotalTaxesAndCharges = (total * taxesAndChargesRate) / 100;
    const discountAmount = form.getFieldValue('discount_amount') || 0;
    const totalAdvance = form.getFieldValue('total_advance') || 0;
    const roundingAdjustment = form.getFieldValue('rounding_adjustment') || 0;
    
    const grandTotal = total + baseTotalTaxesAndCharges - discountAmount;
    const roundedTotal = Math.round(grandTotal + roundingAdjustment);
    const outstandingAmount = roundedTotal - totalAdvance;

    return {
      totalQty,
      total,
      baseTotalTaxesAndCharges,
      grandTotal,
      roundedTotal,
      outstandingAmount,
    };
  };

  const totals = calculateTotals();

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<SalesInvoice> = {
        name: values.name,
        customer: values.customer,
        customer_name: values.customer_name,
        branch: values.branch,
        posting_date: values.posting_date ? dayjs(values.posting_date).format('YYYY-MM-DD') : '',
        posting_time: values.posting_time ? dayjs(values.posting_time).format('HH:mm:ss') : '',
        due_date: values.due_date ? dayjs(values.due_date).format('YYYY-MM-DD') : '',
        status: values.status,
        is_return: values.is_return ? 1 : 0,
        total_qty: totals.totalQty,
        total: totals.total,
        taxes_and_charges: values.taxes_and_charges,
        total_advance: values.total_advance,
        outstanding_amount: totals.outstandingAmount,
        base_total_taxes_and_charges: totals.baseTotalTaxesAndCharges,
        discount_amount: values.discount_amount,
        grand_total: totals.grandTotal,
        rounding_adjustment: values.rounding_adjustment,
        rounded_total: totals.roundedTotal,
        updated_at: new Date().toISOString(),
        items: invoiceItems,
        pjp_histories: pjpHistories,
      };
      
      await dispatch(updateSalesInvoice({ 
        name: selectedSalesInvoice?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Sales Invoice Updated Successfully',
        message: `Sales Invoice "${values.name}" has been updated successfully.`,
      });
      
      message.success('Sales invoice updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update sales invoice data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update sales invoice');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/sales-invoice/sales-invoice-list');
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

  const handleSwitchToDuplicateMode = () => {
  try {
    // Save original name
    setOriginalInvoiceName(form.getFieldValue('name'));
    
    // Update form fields untuk duplicate
    form.setFieldsValue({
      // CLEAR: name (akan auto-generate saat create)
      name: undefined,
      
      // RESET: status to Draft
      status: 'Draft',
      
      // RESET: posting date to today
      posting_date: dayjs(),
      posting_time: dayjs(),
    });
    
    // Switch to duplicate mode
    setIsDuplicateMode(true);
    
    message.success({
      content: 'Switched to duplicate mode. You can now edit and create a new Sales Invoice.',
      duration: 5,
    });
    
    console.log('✅ Duplicate mode activated');
    
  } catch (err: any) {
    console.error('Error switching to duplicate mode:', err);
    message.error('Failed to switch to duplicate mode');
  }
};

// ✅ NEW: Cancel Duplicate Mode
const handleCancelDuplicateMode = () => {
  try {
    // Restore original data
    if (selectedSalesInvoice) {
      form.setFieldsValue({
        name: selectedSalesInvoice.name || originalInvoiceName,
        status: selectedSalesInvoice.status || 'Draft',
        posting_date: selectedSalesInvoice.posting_date ? dayjs(selectedSalesInvoice.posting_date) : null,
        posting_time: selectedSalesInvoice.posting_time ? dayjs(selectedSalesInvoice.posting_time, 'HH:mm:ss') : null,
      });
    }
    
    setIsDuplicateMode(false);
    
    message.info('Cancelled duplicate mode. Returned to edit mode.');
    
  } catch (err: any) {
    console.error('Error cancelling duplicate mode:', err);
    message.error('Failed to cancel duplicate mode');
  }
};

// ✅ NEW: Create New Sales Invoice (from duplicate mode)
const handleCreateFromDuplicate = async () => {
  try {
    const values = await form.validateFields();
    setIsSaving(true);

    if (invoiceItems.length === 0) {
      message.error('Please add at least one invoice item');
      setIsSaving(false);
      return;
    }
    
    const totals = calculateTotals();
    
    const payload: Partial<SalesInvoice> = {
      // name dikosongkan agar auto-generate di backend
      name: undefined,
      customer: values.customer,
      customer_name: values.customer_name,
      branch: values.branch,
      posting_date: values.posting_date ? dayjs(values.posting_date).format('YYYY-MM-DD') : '',
      posting_time: values.posting_time ? dayjs(values.posting_time).format('HH:mm:ss') : '',
      due_date: values.due_date ? dayjs(values.due_date).format('YYYY-MM-DD') : '',
      status: 'Draft', // Always draft for new
      is_return: values.is_return ? 1 : 0,
      total_qty: totals.totalQty,
      total: totals.total,
      taxes_and_charges: values.taxes_and_charges,
      total_advance: values.total_advance,
      outstanding_amount: totals.outstandingAmount,
      base_total_taxes_and_charges: totals.baseTotalTaxesAndCharges,
      discount_amount: values.discount_amount,
      grand_total: totals.grandTotal,
      rounding_adjustment: values.rounding_adjustment,
      rounded_total: totals.roundedTotal,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items: invoiceItems,
      pjp_histories: pjpHistories,
    };

    const response = await dispatch(createSalesInvoice(payload as any)).unwrap();
    
    const newInvoiceName = response?.name;

    if (newInvoiceName) {
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'New Sales Invoice Created Successfully',
        message: `A new Sales Invoice has been created from "${originalInvoiceName}". Redirecting...`,
      });
      
      // Redirect ke halaman edit Sales Invoice baru setelah modal ditutup
      setTimeout(() => {
        navigate(`/dashboard/sales-invoice/sales-invoice-list/${newInvoiceName}/edit-sales-invoice`);
      }, 1500);
    } else {
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'New Sales Invoice Created Successfully',
        message: `A new Sales Invoice has been created from "${originalInvoiceName}".`,
      });
    }
    
    message.success('New Sales Invoice created successfully!');
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Creation Failed',
      message: 'Failed to create new Sales Invoice.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
    });
    message.error(err?.message || 'Failed to create new Sales Invoice');
  } finally {
    setIsSaving(false);
  }
};

const actionMenuItems: MenuProps['items'] = isDuplicateMode ? [
  // ========================================
  // DUPLICATE MODE - Hanya bisa Create
  // ========================================
  {
    key: 'create',
    label: 'Create Sales Invoice',
    icon: <Save className="w-4 h-4" />,
    onClick: handleCreateFromDuplicate,
    disabled: isSaving,
  },
  {
    type: 'divider',
  },
  {
    key: 'cancel-duplicate',
    label: 'Cancel Duplicate',
    icon: <X className="w-4 h-4" />,
    onClick: handleCancelDuplicateMode,
    danger: true,
  },
] : [
  // ========================================
  // EDIT MODE - Normal actions
  // ========================================
  {
    key: 'save',
    label: 'Save Changes',
    icon: <Save className="w-4 h-4" />,
    onClick: handleSave,
  },

  {
    type: 'divider',
  },
  {
    key: 'duplicate',
    label: 'Duplicate as New',
    icon: <CopyOutlined />,
    onClick: handleSwitchToDuplicateMode,
  },
];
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
        uom: item.stock_uom,
      });
    }
  };

  const handleSaveItem = async () => {
    try {
      const values = await itemForm.validateFields();
      
      const qty = Number(values.qty) || 0;
      const rate = values.rate || 0;
      const discountPercentage = values.discount_percentage || 0;
      const discountAmount = values.discount_amount || 0;
      
      const totalDiscountAmount = discountAmount + (rate * discountPercentage / 100);
      const priceAfterDiscount = rate - totalDiscountAmount;
      const amount = qty * priceAfterDiscount;
      
      const itemData: SalesInvoiceItem = {
        ...values,
        qty: qty,
        amount: amount,
        is_free_item: values.is_free_item ? 1 : 0,
        sales_invoice_ref: selectedSalesInvoice?.name || name || '',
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

  // PJP History handlers
  const handleAddPjp = () => {
    pjpForm.resetFields();
    pjpForm.setFieldsValue({
      date: dayjs(),
      payment_amount: 0,
    });
    setEditingPjpIndex(null);
    setIsEditingPjp(true);
  };

  const handleEditPjp = (index: number) => {
    const pjp = pjpHistories[index];
    pjpForm.setFieldsValue({
      ...pjp,
      date: pjp.date ? dayjs(pjp.date) : null,
    });
    setEditingPjpIndex(index);
    setIsEditingPjp(true);
  };

  const handleDeletePjp = (index: number) => {
    const newPjps = pjpHistories.filter((_, i) => i !== index);
    setPjpHistories(newPjps);
    message.success('PJP history deleted successfully');
  };

  const handleSavePjp = async () => {
    try {
      const values = await pjpForm.validateFields();
      
      const pjpData: SalesInvoicePjpHistory = {
        ...values,
        date: values.date ? dayjs(values.date).format('YYYY-MM-DD') : '',
        sales_invoice_ref: selectedSalesInvoice?.name || name || '',
      };
      
      if (editingPjpIndex !== null) {
        const newPjps = [...pjpHistories];
        newPjps[editingPjpIndex] = pjpData;
        setPjpHistories(newPjps);
        message.success('PJP history updated successfully');
      } else {
        setPjpHistories([...pjpHistories, pjpData]);
        message.success('PJP history added successfully');
      }
      
      setIsEditingPjp(false);
      pjpForm.resetFields();
      setEditingPjpIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelPjp = () => {
    setIsEditingPjp(false);
    pjpForm.resetFields();
    setEditingPjpIndex(null);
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

  const pjpColumns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => date ? dayjs(date).format('DD/MM/YYYY') : '-',
    },
    {
      title: 'PJP Reference',
      dataIndex: 'pjp_ref',
      key: 'pjp_ref',
    },
    {
      title: 'Payment Amount',
      dataIndex: 'payment_amount',
      key: 'payment_amount',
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
            onClick={() => handleEditPjp(index)}
            size="small"
          />
          <Popconfirm
            title="Delete PJP history"
            description="Are you sure to delete this PJP history?"
            onConfirm={() => handleDeletePjp(index)}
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

  if (loading && !selectedSalesInvoice) {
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
            {isDuplicateMode ? 'Create New Sales Invoice (Duplicate)' : 'Edit Sales Invoice'}
          </h1>
          <p style={{ 
            fontSize: '14px',
            color: 'var(--theme-text-secondary)'
          }}>
            {isDuplicateMode 
              ? `Creating new Sales Invoice from "${originalInvoiceName}"` 
              : 'Update sales invoice information and items'
            }
          </p>
        </div>
      </div>
      
      {/* Action Buttons */}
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
        
        <ActionDropdown
          // ✅ Save/Create Button
          showSaveButton={true}
          onSave={isDuplicateMode ? handleCreateFromDuplicate : handleSave}
          saveButtonText={isDuplicateMode ? 'Create' : 'Save'}

          saveButtonLoading={isSaving}
          
          // ✅ Cancel Button (hide, sudah ada di luar)
          showCancelButton={false}
          
          // ✅ Dropdown (More Actions)
          items={actionMenuItems}
          buttonText="More"
          buttonType="default"
          loading={isSaving }
        />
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
                            label="Invoice Name"
                            name="name"
                          >
                            <Input placeholder="Enter invoice name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Customer" 
                            name="customer"
                            rules={[{ required: true, message: 'Please select customer!' }]}
                          >
                            <Select 
                              placeholder="Select customer" 
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={customersLoading}
                              onChange={handleCustomerChange}
                            >
                              {customers.map((customer: Customer) => (
                                <Select.Option key={customer.name} value={customer.name}>
                                  {customer.customer} ({customer.name})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Branch" 
                            name="branch"
                            rules={[{ required: true, message: 'Please select branch!' }]}
                          >
                            <Select 
                              placeholder="Select branch" 
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              loading={branchesLoading}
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
                            label="Status" 
                            name="status"
                            rules={[{ required: true, message: 'Please select status!' }]}
                          >
                            <Select placeholder="Select status" size="large">
                              <Select.Option value="Draft">Draft</Select.Option>
                              <Select.Option value="Submitted">Submitted</Select.Option>
                              <Select.Option value="Paid">Paid</Select.Option>
                              <Select.Option value="Unpaid">Unpaid</Select.Option>
                              <Select.Option value="Cancelled">Cancelled</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Posting Date"
                            name="posting_date"
                            rules={[{ required: true, message: 'Please select posting date!' }]}
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Posting Time" 
                            name="posting_time"
                            rules={[{ required: true, message: 'Please select posting time!' }]}
                          >
                            <TimePicker style={{ width: '100%' }} size="large" format="HH:mm:ss" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Due Date" 
                            name="due_date"
                            rules={[{ required: true, message: 'Please select due date!' }]}
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Financial Details */}
                    <Card 
                      title={<span><DollarSign className="w-5 h-5 inline mr-2" />Financial Details</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Taxes and Charges" 
                            name="taxes_and_charges"
                          >
                            <Input placeholder="Enter tax template" size="large" />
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
                              size="large"
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item 
                            label="Total Advance" 
                            name="total_advance"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                              formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Rounding Adjustment" 
                            name="rounding_adjustment"
                          >
                            <InputNumber 
                              placeholder="0" 
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Is Return" 
                            name="is_return"
                            valuePropName="checked"
                          >
                            <Select placeholder="Select" size="large">
                              <Select.Option value={0}>No</Select.Option>
                              <Select.Option value={1}>Yes</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>

                  {/* Items Section */}
                  <Card 
                    title={<span><ShoppingCart className="w-5 h-5 inline mr-2" />Invoice Items</span>}
                    style={{ borderRadius: '12px' , marginTop: '25px'}}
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

                  {/* PJP Histories Section */}
                  <Card 
                    title={<span><History className="w-5 h-5 inline mr-2" />PJP Payment Histories</span>}
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddPjp}
                      >
                        Add PJP History
                      </Button>
                    }
                  >
                    <Table 
                      columns={pjpColumns} 
                      dataSource={pjpHistories}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No PJP histories added yet. Click "Add PJP History" to create one.' }}
                    />
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total Quantity</span>}
                      value={totals.totalQty}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Subtotal</span>}
                      value={totals.total}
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
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Rounded Total</span>}
                      value={totals.roundedTotal}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '20px', fontWeight: 600 }}
                      style={{ marginTop: '16px' }}
                    />
<Statistic 
  title={<span style={{ color: 'var(--theme-text-secondary)' }}>Outstanding</span>}
  value={selectedSalesInvoice?.outstanding_amount || 0}
  prefix="Rp"
  valueStyle={{ color: 'var(--theme-red-500)', fontSize: '18px', fontWeight: 600 }}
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
                        <strong>PJP Histories:</strong> {pjpHistories.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Customer:</strong> {form.getFieldValue('customer_name') || 'N/A'}
                      </div>
                      <div>
                        <strong>Status:</strong> {selectedSalesInvoice?.status || 'N/A'}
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
                        <strong>Created:</strong> {selectedSalesInvoice?.created_at ? new Date(selectedSalesInvoice.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedSalesInvoice?.updated_at ? new Date(selectedSalesInvoice.updated_at).toLocaleString() : 'N/A'}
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
                  label="Division Reference"
                  name="division_ref"
                  rules={[{ required: true, message: 'Please input division!' }]}
                >
                  <Input placeholder="Enter division reference" />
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
                  label="Is Free Item"
                  name="is_free_item"
                  valuePropName="checked"
                >
                  <Select placeholder="Select">
                    <Select.Option value={0}>No</Select.Option>
                    <Select.Option value={1}>Yes</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>

        {/* PJP History Form Modal */}
        <FormModal     
          isOpen={isEditingPjp}
          onClose={handleCancelPjp}
          onSave={handleSavePjp}
          title={editingPjpIndex !== null ? 'Edit PJP History' : 'Add PJP History'}
          saveButtonText={editingPjpIndex !== null ? 'Update PJP History' : 'Add PJP History'}
          width={600}
          loading={false}
          isDark={isDark}
        >
          <Form form={pjpForm} layout="vertical">
            <Form.Item
              label="Date"
              name="date"
              rules={[{ required: true, message: 'Please select date!' }]}
            >
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>

            <Form.Item
              label="PJP Reference"
              name="pjp_ref"
              rules={[{ required: true, message: 'Please input PJP reference!' }]}
            >
              <Input placeholder="Enter PJP reference" />
            </Form.Item>

            <Form.Item
              label="Payment Amount"
              name="payment_amount"
              rules={[{ required: true, message: 'Please input payment amount!' }]}
            >
              <InputNumber 
                placeholder="0" 
                min={0}
                style={{ width: '100%' }}
                formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value: any) => Number(value ? value.replace(/Rp\s?|(,*)/g, '') : 0)}
              />
            </Form.Item>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default EditSalesInvoicePage;