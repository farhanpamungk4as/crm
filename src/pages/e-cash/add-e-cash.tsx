import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, DollarSign, FileText, Calendar, Building2, Tag } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Switch, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber, DatePicker, Statistic } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { createECash } from '../../store/slices/eCashSlice';
import type { ECashRequest, ECashPayment, ECashUnpaid, ECashBreakdown } from '../../types/eCash';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import dayjs from 'dayjs';
import { fetchBranches } from '../../store/slices/branchSlice';
import type { Branch } from '../../types/branch';
import { fetchSalesPersons, fetchSalesPersonByName } from '../../store/slices/salesPersonSlice';
import type { SalesPerson } from '../../types/salesPerson';
import { fetchPJPs } from '../../store/slices/pjpSlice';
import type { PJP, CustomerStop } from '../../types/pjp';
import { fetchBanks } from '../../store/slices/bankSlice';
import { fetchBankAccounts } from '../../store/slices/bankAccountSlice';
import type { Bank } from '../../types/bank';
import type { BankAccount } from '../../types/bankAccount';

const AddECashPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  const { branches } = useAppSelector((state: any) => state.branch);
  
  const { loading, error } = useAppSelector((state) => state.eCash);
  const [isSaving, setIsSaving] = useState(false);
  const [payments, setPayments] = useState<ECashPayment[]>([]);
  const [unpaids, setUnpaids] = useState<ECashUnpaid[]>([]);
  const [breakdowns, setBreakdowns] = useState<ECashBreakdown[]>([]);
  const [branchSearchValue, setBranchSearchValue] = useState("");
  
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [editingPaymentIndex, setEditingPaymentIndex] = useState<number | null>(null);
  const [paymentForm] = Form.useForm();
  
  const [isEditingUnpaid, setIsEditingUnpaid] = useState(false);
  const [editingUnpaidIndex, setEditingUnpaidIndex] = useState<number | null>(null);
  const [unpaidForm] = Form.useForm();
  
  const [isEditingBreakdown, setIsEditingBreakdown] = useState(false);
  const [editingBreakdownIndex, setEditingBreakdownIndex] = useState<number | null>(null);
  const [breakdownForm] = Form.useForm();
  const { salesPersons, loading: salesPersonsLoading } = useAppSelector((state) => state.salesPerson);
const [collectorSearchValue, setCollectorSearchValue] = useState('');
const [selectedBranchCode, setSelectedBranchCode] = useState<string>('');
const { pjps, loading: pjpsLoading } = useAppSelector((state) => state.pjp);

// Tambahkan state baru
const [selectedPJP, setSelectedPJP] = useState<PJP | null>(null);
const [pjpSearchValue, setPjpSearchValue] = useState('');

const { banks, loading: banksLoading } = useAppSelector((state) => state.bank);
const { bankAccounts, loading: bankAccountsLoading } = useAppSelector((state) => state.bankAccount);
const [bankSearchValue, setBankSearchValue] = useState('');
const [bankAccountSearchValue, setBankAccountSearchValue] = useState('');
  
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
    // Set default values for new e-cash
    form.setFieldsValue({
      docstatus_id: 0,
      is_created_manually: 0,
      sync_status: 'pending',
      posting_date: dayjs(),
    });
  }, [form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  useEffect(() => {
  // Fetch collectors with department filter
  dispatch(fetchSalesPersons({ limit: 1000, department: 'Kolektor - UDN' }));
}, [dispatch]);

useEffect(() => {
  dispatch(fetchPJPs({ limit: 1000 }));
  dispatch(fetchBanks({ limit: 1000 }));
  dispatch(fetchBankAccounts({ limit: 1000 }));
}, [dispatch]);

// Handler untuk search collector
const handleCollectorSearch = (value: string) => {
  setCollectorSearchValue(value);
  
  if (!selectedBranchCode) {
    message.warning('Please select branch first');
    return;
  }
  
  if (value && value.length >= 2) {
    dispatch(fetchSalesPersons({ 
      limit: 50, 
      name: value,
      department: 'Kolektor - UDN',
      branch_code: selectedBranchCode 
    }));
  } else if (!value) {
    dispatch(fetchSalesPersons({ 
      limit: 1000,
      department: 'Kolektor - UDN',
      branch_code: selectedBranchCode 
    }));
  }
};

const handleBranchChange = (branchCode: string) => {
  const branch = branches?.find((b: Branch) => b.code === branchCode);
  
  if (branch) {
    form.setFieldsValue({
      branch_code: branch.code,
      branch_ref: branch.name,
      collector_ref: undefined, // Reset collector when branch changes
    });
    
    setSelectedBranchCode(branch.code);
    
    // Fetch collectors for this branch
    dispatch(fetchSalesPersons({ 
      limit: 1000, 
      department: 'Kolektor - UDN',
      branch_code: branch.code 
    }));
    
    message.info(`Collectors filtered by branch: ${branch.name}`);
  }
};

const handleBankSearch = (value: string) => {
  setBankSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchBanks({ limit: 50, name: value }));
  } else if (!value) {
    dispatch(fetchBanks({ limit: 1000 }));
  }
};

const handleBankAccountSearch = (value: string) => {
  setBankAccountSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchBankAccounts({ limit: 50, name: value }));
  } else if (!value) {
    dispatch(fetchBankAccounts({ limit: 1000 }));
  }
};

// Handler untuk search PJP
const handlePJPSearch = (value: string) => {
  setPjpSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchPJPs({ limit: 50, name: value }));
  } else if (!value) {
    dispatch(fetchPJPs({ limit: 1000 }));
  }
};

// Handler untuk PJP change
const handlePJPChange = async (pjpId: number) => {
  console.log('=== handlePJPChange START ===');
  console.log('pjpId:', pjpId);
  
  const pjp = pjps?.find((p: PJP) => p.id === pjpId);
  console.log('Found PJP:', pjp);
  
  if (pjp) {
    setSelectedPJP(pjp);
    console.log('Selected PJP set:', pjp);
    
    const branchRef = pjp.branch_ref;
    const branchName = pjp.branch_name;
    const branchCode = pjp.branch_code;
    
    console.log('Branch properties:', { branchRef, branchName, branchCode });
    
    const branchSearchParam = branchName || branchRef || branchCode;
    
    console.log('Branch search param:', branchSearchParam);
    
    if (branchSearchParam) {
      console.log('Fetching branch with param:', branchSearchParam);
      
      try {
        // Fetch branch
        const branchResponse = await dispatch(fetchBranches({ 
          limit: 1000, 
          name: branchSearchParam 
        })).unwrap();
        
        console.log('Fetch branches response:', branchResponse);
        console.log('Response data:', branchResponse.data);
        console.log('First branch:', branchResponse.data?.[0]);
        
        const fetchedBranchCode = branchResponse.data?.[0]?.code;
        const fetchedBranchName = branchResponse.data?.[0]?.name;
        
        console.log('Extracted branch code:', fetchedBranchCode);
        console.log('Extracted branch name:', fetchedBranchName);
        
        if (fetchedBranchCode) {
          console.log('Branch code found, auto-filling form...');
          
          // ✅ Fetch employee/sales person by name untuk dapat employee_code
          let employeeCode = '';
          let employeeName = '';
          
          if (pjp.salesman_name) {
            console.log('Fetching employee by name:', pjp.salesman_name);
            
            try {
              const employeeResponse = await dispatch(fetchSalesPersons({ 
                limit: 1,
                name: pjp.salesman_ref,
              })).unwrap();
              
              console.log('Employee response:', employeeResponse);
              console.log('Employee data:', employeeResponse.data);
              
              if (employeeResponse.data && employeeResponse.data.length > 0) {
                const employee = employeeResponse.data[0];
                employeeCode = employee.employee_code || '';
                employeeName = employee.sales_person || employee.name || pjp.salesman_name;
                
                console.log('Employee found:', {
                  employee_code: employeeCode,
                  employee_name: employeeName
                });
              } else {
                console.warn('No employee found with name:', pjp.salesman_name);
              }
            } catch (employeeError) {
              console.error('Failed to fetch employee:', employeeError);
            }
          }
          
          // Auto-fill form dengan semua data termasuk employee_ref
          form.setFieldsValue({
            pjp_id: pjp.id,
            pjp_name: pjp.name,
            branch_code: fetchedBranchCode,
            branch_ref: fetchedBranchName,
            collector_ref: pjp.salesman_ref,
            collector_name: pjp.salesman_name,
            employee_ref: employeeCode || 'ga ada', // ✅ Employee code
            employee_name: employeeName || pjp.salesman_name || '', // ✅ Employee name
          });
          
          console.log('Form values set:', {
            pjp_id: pjp.id,
            pjp_name: pjp.name,
            branch_code: fetchedBranchCode,
            branch_ref: fetchedBranchName,
            collector_ref: pjp.salesman_ref,
            collector_name: pjp.salesman_name,
            employee_ref: employeeCode,
            employee_name: employeeName,
          });
          
          setSelectedBranchCode(fetchedBranchCode);
          console.log('Selected branch code set:', fetchedBranchCode);
          
          // Fetch collectors untuk branch ini
          console.log('Fetching sales persons with params:', {
            limit: 1000,
            department: 'Kolektor - UDN',
            branch_code: fetchedBranchCode
          });
          
          dispatch(fetchSalesPersons({ 
            limit: 1000, 
            department: 'Kolektor - UDN',
            branch_code: fetchedBranchCode 
          }));
          
          message.success(`PJP "${pjp.name}" selected. Branch, Salesman, and Employee auto-filled.`);
          console.log('Success message shown');
        } else {
          console.warn('Branch code not found in response');
          message.warning(`Branch not found.`);
        }
      } catch (error) {
        console.error('Failed to fetch branch:', error);
        message.error('Failed to fetch branch information.');
      }
    } else {
      console.warn('No branch information available in PJP');
      message.warning('No branch information available in this PJP');
    }
    
    // Jika is_created_manually aktif, auto-fill payments dari customer_stop
    const isCreatedManually = form.getFieldValue('is_created_manually');
    console.log('is_created_manually:', isCreatedManually);
    console.log('customer_stop:', pjp.customer_stop);
    
    if (isCreatedManually && pjp.customer_stop && pjp.customer_stop.length > 0) {
      console.log('Auto-filling payments from PJP customer_stop...');
      autoFillPaymentsFromPJP(pjp);
    } else {
      console.log('Skipping auto-fill payments');
    }
  } else {
    console.warn('PJP not found with id:', pjpId);
  }
  
  console.log('=== handlePJPChange END ===');
};

// Fungsi untuk auto-fill payments dari PJP customer_stop
// Fungsi untuk auto-fill payments dari PJP customer_stop
const autoFillPaymentsFromPJP = (pjp: PJP) => {
  if (!pjp.customer_stop || pjp.customer_stop.length === 0) {
    message.info('No customer stops found in selected PJP');
    return;
  }
  
  const newPayments: ECashPayment[] = pjp.customer_stop.map((stop: CustomerStop) => ({
    sales_invoice_ref: stop.sales_invoice_ref || '',
    sales_invoice_code: stop.sales_invoice_ref || '',
    customer_ref: stop.customer_ref || '',
    delivery_note_ref: stop.delivery_note_id || '',
    delivery_note_code: stop.delivery_note_id || '',
    invoice_outstanding_amount: stop.outstanding_amount|| 0,
    payment_amount: 0, // User input manual
    payment_total_amount: 0, // User input manual
    delivery_note_amount: 0,
    mode_of_payment: '', // User pilih manual
    bank: '',
    bank_account: '',
    payment_reference: '',
    payment_date: '', // User pilih manual
    giro_due_date: undefined,
    additional_cost_type: '',
    additional_cost_amount: 0,
  }));
  
  setPayments(newPayments);
  message.success(`${newPayments.length} payments auto-filled from PJP customer stops. Please fill in payment amounts and details.`);
};

// Handler untuk is_created_manually switch
const handleIsCreatedManuallyChange = (checked: boolean) => {
  form.setFieldsValue({ is_created_manually: checked ? 1 : 0 });
  
  if (checked && selectedPJP && selectedPJP.customer_stop && selectedPJP.customer_stop.length > 0) {
    // Auto-fill payments dari PJP
    autoFillPaymentsFromPJP(selectedPJP);
  } else if (!checked) {
    // Clear payments ketika switch ke No
    setPayments([]);
    message.info('Payments cleared');
  }
};

const handleCollectorChange = async (collectorName: string) => {
  try {
    message.loading({ content: 'Loading collector details...', key: 'collectorLoad' });
    
    const collector = await dispatch(fetchSalesPersonByName(collectorName)).unwrap();
    
    if (collector) {
      form.setFieldsValue({
        collector_ref: collector.name,
        // collector_name: collector.sales_person,
      });
      
      message.success({ 
        content: 'Collector selected successfully', 
        key: 'collectorLoad',
        duration: 2
      });
    }
  } catch (error: any) {
    console.error('Error fetching collector details:', error);
    message.error({ 
      content: 'Failed to load collector details', 
      key: 'collectorLoad',
      duration: 3
    });
  }
};

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<ECashRequest> = {
        name: values.name,
        posting_date: values.posting_date ? dayjs(values.posting_date).format('YYYY-MM-DD') : '',
        docstatus_id: values.docstatus_id,
        branch_code: values.branch_code,
        branch_ref: values.branch_ref,
        is_created_manually: values.is_created_manually ? 1 : 0,
        collector_ref: values.collector_ref,
        sync_status: values.sync_status,
        employee_ref: values.employee_ref, // ✅ TAMBAHKAN
        employee_name: values.collector_name,
        collector_name: values.collector_name,
        payments: payments,
        unpaids: unpaids,
        breakdowns: breakdowns,
        pjp_id: values.pjp_id,
        pjp_name: values.pjp_name,
        user_type: "Collector", // ✅ TAMBAHKAN
      };
      
      await dispatch(createECash(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'E-Cash Created Successfully',
        message: `E-Cash "${values.name}" has been created successfully.`,
      });
      
      message.success('E-Cash created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create e-cash data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create e-cash');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/e-cash/e-cash-list');
  };

  const handleBranchSearch = (value: string) => {
      setBranchSearchValue(value);
      if (value && value.length >= 2) {
        dispatch(fetchBranches({ limit: 50, name: value }));
      } else if (!value) {
        dispatch(fetchBranches({ limit: 1000 }));
      }
    };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  // Payment handlers
  const handleAddPayment = () => {
    paymentForm.resetFields();
    paymentForm.setFieldsValue({
      payment_date: dayjs(),
    });
    setEditingPaymentIndex(null);
    setIsEditingPayment(true);
  };

  const handleEditPayment = (index: number) => {
    const payment = payments[index];
    paymentForm.setFieldsValue({
      ...payment,
      payment_date: payment.payment_date ? dayjs(payment.payment_date) : null,
      giro_due_date: payment.giro_due_date ? dayjs(payment.giro_due_date) : null,
    });
    setEditingPaymentIndex(index);
    setIsEditingPayment(true);
  };

  const handleDeletePayment = (index: number) => {
    const newPayments = payments.filter((_, i) => i !== index);
    setPayments(newPayments);
    message.success('Payment deleted successfully');
  };

  const handleSavePayment = async () => {
    try {
      const values = await paymentForm.validateFields();
      
      const paymentData: ECashPayment = {
        ...values,
        payment_date: values.payment_date ? dayjs(values.payment_date).format('YYYY-MM-DD') : '',
        giro_due_date: values.giro_due_date ? dayjs(values.giro_due_date).format('YYYY-MM-DD') : undefined,
      };
      
      if (editingPaymentIndex !== null) {
        const newPayments = [...payments];
        newPayments[editingPaymentIndex] = paymentData;
        setPayments(newPayments);
        message.success('Payment updated successfully');
      } else {
        setPayments([...payments, paymentData]);
        message.success('Payment added successfully');
      }
      
      setIsEditingPayment(false);
      paymentForm.resetFields();
      setEditingPaymentIndex(null);
      setBankSearchValue('');
setBankAccountSearchValue('');
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelPayment = () => {
    setIsEditingPayment(false);
    paymentForm.resetFields();
    setEditingPaymentIndex(null);
    setBankSearchValue('');
setBankAccountSearchValue('');
  };

  // Unpaid handlers
  const handleAddUnpaid = () => {
    unpaidForm.resetFields();
    setEditingUnpaidIndex(null);
    setIsEditingUnpaid(true);
  };

  const handleEditUnpaid = (index: number) => {
    const unpaid = unpaids[index];
    unpaidForm.setFieldsValue(unpaid);
    setEditingUnpaidIndex(index);
    setIsEditingUnpaid(true);
  };

  const handleDeleteUnpaid = (index: number) => {
    const newUnpaids = unpaids.filter((_, i) => i !== index);
    setUnpaids(newUnpaids);
    message.success('Unpaid deleted successfully');
  };

  const handleSaveUnpaid = async () => {
    try {
      const values = await unpaidForm.validateFields();
      
      if (editingUnpaidIndex !== null) {
        const newUnpaids = [...unpaids];
        newUnpaids[editingUnpaidIndex] = values;
        setUnpaids(newUnpaids);
        message.success('Unpaid updated successfully');
      } else {
        setUnpaids([...unpaids, values]);
        message.success('Unpaid added successfully');
      }
      
      setIsEditingUnpaid(false);
      unpaidForm.resetFields();
      setEditingUnpaidIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelUnpaid = () => {
    setIsEditingUnpaid(false);
    unpaidForm.resetFields();
    setEditingUnpaidIndex(null);
  };

  // Breakdown handlers
  const handleAddBreakdown = () => {
    breakdownForm.resetFields();
    breakdownForm.setFieldsValue({
      is_matched: 0,
      declared_qty: 0,
  
    });
    setEditingBreakdownIndex(null);
    setIsEditingBreakdown(true);
  };

  const handleEditBreakdown = (index: number) => {
    const breakdown = breakdowns[index];
    breakdownForm.setFieldsValue(breakdown);
    setEditingBreakdownIndex(index);
    setIsEditingBreakdown(true);
  };

  const handleDeleteBreakdown = (index: number) => {
    const newBreakdowns = breakdowns.filter((_, i) => i !== index);
    setBreakdowns(newBreakdowns);
    message.success('Breakdown deleted successfully');
  };

  const handleSaveBreakdown = async () => {
    try {
      const values = await breakdownForm.validateFields();
      
      if (editingBreakdownIndex !== null) {
        const newBreakdowns = [...breakdowns];
        newBreakdowns[editingBreakdownIndex] = values;
        setBreakdowns(newBreakdowns);
        message.success('Breakdown updated successfully');
      } else {
        setBreakdowns([...breakdowns, values]);
        message.success('Breakdown added successfully');
      }
      
      setIsEditingBreakdown(false);
      breakdownForm.resetFields();
      setEditingBreakdownIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelBreakdown = () => {
    setIsEditingBreakdown(false);
    breakdownForm.resetFields();
    setEditingBreakdownIndex(null);
  };

  // Calculate totals
  const totalPaymentAmount = payments.reduce((sum, payment) => sum + (payment.payment_amount || 0), 0);
  const totalCashAmount = payments
    .filter(p => p.mode_of_payment === 'Cash')
    .reduce((sum, payment) => sum + (payment.payment_amount || 0), 0);
  const totalTransferAmount = payments
    .filter(p => p.mode_of_payment === 'Transfer')
    .reduce((sum, payment) => sum + (payment.payment_amount || 0), 0);
  const totalGiroAmount = payments
    .filter(p => p.mode_of_payment === 'Giro')
    .reduce((sum, payment) => sum + (payment.payment_amount || 0), 0);

  const paymentColumns = [
    {
      title: 'Sales Invoice',
      dataIndex: 'sales_invoice_code',
      key: 'sales_invoice_code',
    },
     {
    title: 'Customer', // ✅ TAMBAHKAN
    dataIndex: 'customer_ref',
    key: 'customer_ref',
  },
    {
      title: 'Payment Amount',
      dataIndex: 'payment_amount',
      key: 'payment_amount',
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
    },
     {
    title: 'Payment Total', // ✅ TAMBAHKAN
    dataIndex: 'payment_total_amount',
    key: 'payment_total_amount',
    render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
  },
    {
      title: 'Mode of Payment',
      dataIndex: 'mode_of_payment',
      key: 'mode_of_payment',
    },
    {
  title: 'Bank',
  dataIndex: 'bank',
  key: 'bank',
  render: (value: string) => value || '-',
},
{
  title: 'Bank Account',
  dataIndex: 'bank_account',
  key: 'bank_account',
  render: (value: string) => value || '-',
},
    {
    title: 'Additional Cost', // ✅ TAMBAHKAN
    key: 'additional_cost',
    render: (record: ECashPayment) => (
      record.additional_cost_type ? (
        <div>
          <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)' }}>
            {record.additional_cost_type}
          </div>
          <div style={{ fontSize: '14px', fontWeight: 500 }}>
            Rp {record.additional_cost_amount?.toLocaleString('id-ID') || 0}
          </div>
        </div>
      ) : '-'
    ),
  },
    {
      title: 'Invoice Outstanding Amount',
      dataIndex: 'invoice_outstanding_amount',
      key: 'invoice_outstanding_amount',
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
            onClick={() => handleEditPayment(index)}
            size="small"
          />
          <Popconfirm
            title="Delete payment"
            description="Are you sure to delete this payment?"
            onConfirm={() => handleDeletePayment(index)}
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

  const unpaidColumns = [
    {
      title: 'Sales Invoice Reference',
      dataIndex: 'sales_invoice_ref',
      key: 'sales_invoice_ref',
    },
    {
      title: 'Sales Invoice Code',
      dataIndex: 'sales_invoice_code',
      key: 'sales_invoice_code',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditUnpaid(index)}
            size="small"
          />
          <Popconfirm
            title="Delete unpaid"
            description="Are you sure to delete this unpaid?"
            onConfirm={() => handleDeleteUnpaid(index)}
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

  const breakdownColumns = [
    {
      title: 'Denomination Type',
      dataIndex: 'denomination_type',
      key: 'denomination_type',
    },
    {
      title: 'Denomination Value',
      dataIndex: 'denomination_value',
      key: 'denomination_value',
      render: (value: number) => `Rp ${value?.toLocaleString('id-ID') || 0}`,
    },
    {
      title: 'Declared Qty',
      dataIndex: 'declared_qty',
      key: 'declared_qty',
    },
    {
      title: 'Verified Qty',
      dataIndex: 'verified_qty',
      key: 'verified_qty',
    },
    {
      title: 'Matched',
      dataIndex: 'is_matched',
      key: 'is_matched',
      render: (value: number) => (
        <Tag color={value === 1 ? 'success' : 'default'}>
          {value === 1 ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditBreakdown(index)}
            size="small"
          />
          <Popconfirm
            title="Delete breakdown"
            description="Are you sure to delete this breakdown?"
            onConfirm={() => handleDeleteBreakdown(index)}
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

  if (loading) {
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
                        Add New E-Cash
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new e-cash transaction with payment details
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
                      {isSaving ? 'Creating...' : 'Create E-Cash'}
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
                            label="E-Cash Name"
                            name="name"
                          >
                            <Input placeholder="Auto Generated" size="large" readOnly />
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
                      {/* PJP Selection */}
<Row gutter={16}>
  <Col span={24}>
    <Form.Item
      label="PJP (Permanent Journey Plan)"
      name="pjp_id"
      tooltip="Select PJP to auto-fill branch, salesman, and customer stops"
    >
      <Select
        placeholder="Select PJP (Optional)"
        size="large"
        showSearch
        allowClear
        optionFilterProp="children"
        loading={pjpsLoading}
        onSearch={handlePJPSearch}
        onChange={handlePJPChange}
        onClear={() => {
          setSelectedPJP(null);
          form.setFieldsValue({
            pjp_id: undefined,
    pjp_name: undefined,
            branch_code: undefined,
            branch_ref: undefined,
            collector_ref: undefined,
          });
          setSelectedBranchCode('');
        }}
        
        filterOption={false}
        notFoundContent={pjpsLoading ? <Spin size="small" /> : 'No PJP found'}
      >
        {pjps?.map((pjp: PJP) => (
          <Select.Option key={pjp.id} value={pjp.id}>
            {pjp.name} - {pjp.salesman_name} ({pjp.branch_name})
          </Select.Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
</Row>
<Row gutter={16}>
  <Col span={24}>
    <Form.Item 
      label="PJP Name" 
      name="pjp_name"
    >
      <Input placeholder="PJP name (auto-filled)" size="large" disabled />
    </Form.Item>
  </Col>
</Row>
                    <Row gutter={16}>
  <Col span={12}>
    <Form.Item
      label="Branch"
      name="branch_code"
      rules={[{ required: true, message: 'Please select branch!' }]}
      tooltip={selectedPJP ? "Auto-filled from PJP" : "Select branch first to load collectors"}
    >
      <Select 
        placeholder="Select branch" 
        size="large"
        showSearch
        optionFilterProp="children"
        filterOption={false}
        onSearch={handleBranchSearch}
        onChange={handleBranchChange}
        disabled={!!selectedPJP} // Disable jika PJP dipilih
      >
        {branches?.map((branch: Branch) => (
          <Select.Option key={branch.code} value={branch.code}>
            {branch.code} - {branch.name}
          </Select.Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
  <Col span={12}>
    <Form.Item 
      label="Branch Name" 
      name="branch_ref"
    >
      <Input placeholder="Branch name (auto-filled)" size="large" disabled />
    </Form.Item>
  </Col>
</Row>
                      <Row gutter={16}>
                       <Col span={12}>
  <Form.Item
    label="Collector Reference"
    name="collector_ref"
    tooltip={selectedPJP ? "Auto-filled from PJP" : "Collectors filtered by selected branch"}
  >
    <Select
      placeholder={selectedBranchCode ? "Select collector" : "Select branch first"}
      size="large"
      showSearch
      optionFilterProp="children"
      loading={salesPersonsLoading}
      onChange={handleCollectorChange}
      onSearch={handleCollectorSearch}
      filterOption={false}
      disabled={!selectedBranchCode || !!selectedPJP} // Disable jika PJP dipilih
      notFoundContent={
        salesPersonsLoading 
          ? <Spin size="small" /> 
          : !selectedBranchCode 
          ? 'Please select branch first' 
          : 'No collector found'
      }
    >
      {salesPersons
        ?.filter((sp: SalesPerson) => 
          sp.department === 'Kolektor - UDN' && 
          sp.branch_code === selectedBranchCode
        )
        ?.map((collector: SalesPerson) => (
          <Select.Option key={collector.name} value={collector.name}>
            {collector.sales_person} ({collector.name})
          </Select.Option>
        ))}
    </Select>
  </Form.Item>
  
</Col>
 <Col span={12}>
    <Form.Item
      label="Collector Name"
      name="collector_name"
      tooltip="Collector name (auto-filled)"
    >
      <Input 
        placeholder="Collector name (auto-filled)"
        size="large" 
        disabled
      />
    </Form.Item>
  </Col>
    <Col span={12}>
  <Form.Item
    label="Employee Reference"
    name="employee_ref"
    tooltip="Employee reference (auto-filled when available)"
  >
    <Input 
      placeholder="(auto-filled)"
      size="large" 
      readOnly
    />
  </Form.Item>
</Col>
                          <Col span={12}>
                            <Form.Item 
                              label="Employee Name" 
                              name="employee_name"
                              tooltip="Employee name (auto-filled when available)"
                            >
                              <Input 
                                placeholder= "Auto-generated from system"
                                size="large" 
                                readOnly
                              />
                            </Form.Item>
                          </Col>

                        <Col span={12}>
                       <Form.Item 
                                                                        label="Document Status" 
                                                                        name="docstatus_id"
                                                                      >
                                                                        <Form.Item noStyle shouldUpdate>
                                                                          {({ getFieldValue }) => {
                                                                            const status = getFieldValue('docstatus_id');
                                                                            const isSubmitted = status === 1;
                                                                            
                                                                            return (
                                                                              <div style={{ 
                                                                                padding: '8px 12px',
                                                                                borderRadius: '6px',
                                                                                display: 'inline-flex',
                                                                                alignItems: 'center',
                                                                                gap: '8px',
                                                                                background: isSubmitted 
                                                                                  ? 'var(--theme-emerald-50, #ecfdf5)'
                                                                                  : 'var(--theme-bg-tertiary)',
                                                                                color: isSubmitted 
                                                                                  ? 'var(--theme-emerald-900, #064e3b)'
                                                                                  : 'var(--theme-text-primary)',
                                                                                border: `2px solid ${isSubmitted ? 'var(--theme-emerald-500)' : 'var(--theme-yellow-500)'}`,
                                                                                fontWeight: 600,
                                                                                fontSize: '14px'
                                                                              }}>
                                                                                <span style={{
                                                                                  width: '8px',
                                                                                  height: '8px',
                                                                                  borderRadius: '50%',
                                                                                  background: isSubmitted ? 'var(--theme-emerald-500)' : 'var(--theme-yellow-500)'
                                                                                }} />
                                                                                {isSubmitted ? 'Submitted' : 'Draft'}
                                                                              </div>
                                                                            );
                                                                          }}
                                                                        </Form.Item>
                                                                      </Form.Item>
                        </Col>
                         <Col span={12}>
                          <Form.Item
                            label="Sync Status"
                            name="sync_status"
                          >
                            <Select placeholder="Select sync status" size="large">
                              <Select.Option value="pending">Pending</Select.Option>
                              <Select.Option value="synced">Synced</Select.Option>
                              <Select.Option value="failed">Failed</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                     <Col span={12}>
  <Form.Item
    label="Created Manually"
    name="is_created_manually"
    valuePropName="checked"
    tooltip="When enabled and PJP is selected, payments will be auto-filled from PJP customer stops"
    getValueProps={(value) => ({ checked: value === 1 })}
  >
    <Switch
      checkedChildren="Yes"
      unCheckedChildren="No"
      onChange={handleIsCreatedManuallyChange}
    />
  </Form.Item>
</Col>
 <Col span={12}>
                          <Form.Item
                            label="User Type"
                            name="user_type"
                          >
                             <Select  size="large">
      <Select.Option value="collector">Collector</Select.Option>
    </Select>
                          </Form.Item>
                        </Col>
                     
                      </Row>
                    </Card>
                  </Form>

                  {/* Payments Section */}
                  <Card 
                    title={<span><DollarSign className="w-5 h-5 inline mr-2" />Payments</span>}
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddPayment}
                      >
                        Add Payment
                      </Button>
                    }
                  >
                    <Table 
                      columns={paymentColumns} 
                      dataSource={payments}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No payments added yet. Click "Add Payment" to create one.' }}
                      scroll={{ x: 'max-content' }}
                    />{payments.length > 0 && (
    <div style={{ 
      marginTop: '24px', 
      padding: '20px',
      background: isDark ? 'rgba(48, 54, 61, 0.3)' : 'rgba(0, 0, 0, 0.02)',
      borderRadius: '8px',
      border: `1px solid ${isDark ? '#30363d' : '#e1e4e8'}`
    }}>
      <h4 style={{ 
        fontSize: '14px', 
        fontWeight: 600, 
        color: 'var(--theme-text-primary)', 
        marginBottom: '16px' 
      }}>
        Payment Summary
      </h4>
      
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item label="All Transfer Payment Nominal" style={{ marginBottom: '16px' }}>
            <Input 
              value={`Rp ${totalTransferAmount.toLocaleString('id-ID')}`}
              size="large"
              readOnly
              style={{ 
                background: isDark ? '#161b22' : '#f6f8fa',
                color: 'var(--theme-text-primary)',
                fontWeight: 600
              }}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="All Giro Payment Nominal" style={{ marginBottom: '16px' }}>
            <Input 
              value={`Rp ${totalGiroAmount.toLocaleString('id-ID')}`}
              size="large"
              readOnly
              style={{ 
                background: isDark ? '#161b22' : '#f6f8fa',
                color: 'var(--theme-text-primary)',
                fontWeight: 600
              }}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="All Giro Applied Nominal" style={{ marginBottom: '16px' }}>
            <Input 
              value={`Rp ${totalGiroAmount.toLocaleString('id-ID')}`}
              size="large"
              readOnly
              style={{ 
                background: isDark ? '#161b22' : '#f6f8fa',
                color: 'var(--theme-text-primary)',
                fontWeight: 600
              }}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item label="Grand Total" style={{ marginBottom: '16px' }}>
            <Input 
              value={`Rp ${totalPaymentAmount.toLocaleString('id-ID')}`}
              size="large"
              readOnly
              style={{ 
                background: isDark ? 'rgba(63, 185, 80, 0.1)' : 'rgba(63, 185, 80, 0.05)',
                color: 'var(--theme-emerald-500)',
                fontWeight: 700,
                fontSize: '16px',
                border: `1px solid ${isDark ? 'rgba(63, 185, 80, 0.3)' : 'rgba(63, 185, 80, 0.2)'}`
              }}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="All Cash Applied Nominal" style={{ marginBottom: '16px' }}>
            <Input 
              value={`Rp ${totalCashAmount.toLocaleString('id-ID')}`}
              size="large"
              readOnly
              style={{ 
                background: isDark ? '#161b22' : '#f6f8fa',
                color: 'var(--theme-text-primary)',
                fontWeight: 600
              }}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Cash Different Amount" style={{ marginBottom: '16px' }}>
            <Input 
              value={`Rp ${(totalCashAmount - totalPaymentAmount).toLocaleString('id-ID')}`}
              size="large"
              readOnly
              style={{ 
                background: (totalCashAmount - totalPaymentAmount) === 0 
                  ? (isDark ? 'rgba(63, 185, 80, 0.1)' : 'rgba(63, 185, 80, 0.05)')
                  : (isDark ? 'rgba(248, 81, 73, 0.1)' : 'rgba(248, 81, 73, 0.05)'),
                color: (totalCashAmount - totalPaymentAmount) === 0 
                  ? 'var(--theme-emerald-500)' 
                  : 'var(--theme-red-500)',
                fontWeight: 600,
                border: `1px solid ${
                  (totalCashAmount - totalPaymentAmount) === 0 
                    ? (isDark ? 'rgba(63, 185, 80, 0.3)' : 'rgba(63, 185, 80, 0.2)')
                    : (isDark ? 'rgba(248, 81, 73, 0.3)' : 'rgba(248, 81, 73, 0.2)')
                }`
              }}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item label="All Quantity Matched" style={{ marginBottom: '0' }}>
            <Input 
              value={`${breakdowns.filter(b => b.is_matched === 1).length} / ${breakdowns.length} items`}
              size="large"
              readOnly
              style={{ 
                background: isDark ? '#161b22' : '#f6f8fa',
                color: 'var(--theme-text-primary)',
                fontWeight: 600
              }}
            />
          </Form.Item>
        </Col>
      </Row>
    </div>
  )}
                  </Card>

                  {/* Unpaids Section */}
                  <Card 
                    title={<span><FileText className="w-5 h-5 inline mr-2" />Unpaid Invoices</span>}
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddUnpaid}
                      >
                        Add Unpaid
                      </Button>
                    }
                  >
                    <Table 
                      columns={unpaidColumns} 
                      dataSource={unpaids}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No unpaid invoices added yet. Click "Add Unpaid" to create one.' }}
                    />
                  </Card>

                  {/* Breakdowns Section */}
                  <Card 
                    title={<span><Building2 className="w-5 h-5 inline mr-2" />Cash Breakdown</span>}
                    style={{ borderRadius: '12px', marginTop: '25px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddBreakdown}
                      >
                        Add Breakdown
                      </Button>
                    }
                  >
                    <Table 
                      columns={breakdownColumns} 
                      dataSource={breakdowns}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No breakdowns added yet. Click "Add Breakdown" to create one.' }}
                      scroll={{ x: 'max-content' }}
                    />
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Payment Summary
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total Payment</span>}
                      value={totalPaymentAmount}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '20px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Cash</span>}
                      value={totalCashAmount}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Transfer</span>}
                      value={totalTransferAmount}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Giro</span>}
                      value={totalGiroAmount}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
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
                        <strong>Payments:</strong> {payments.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Unpaids:</strong> {unpaids.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Breakdowns:</strong> {breakdowns.length}
                      </div>
                    </div>
                  </Card>

                  {/* Required Fields Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Required Fields
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        <li>E-Cash Name</li>
                        <li>Posting Date</li>
                        <li>Branch Code</li>
                        <li>Branch Reference</li>
                        <li>Document Status</li>
                      </ul>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fill in all required fields. You can add payments, unpaid invoices, and cash breakdowns using the respective "Add" buttons.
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

        {/* Payment Form Modal */}
        <FormModal     
          isOpen={isEditingPayment}
          onClose={handleCancelPayment}
          onSave={handleSavePayment}
          title={editingPaymentIndex !== null ? 'Edit Payment' : 'Add Payment'}
          saveButtonText={editingPaymentIndex !== null ? 'Update Payment' : 'Add Payment'}
          width={800}
          loading={false}
          isDark={isDark}
        >
          <Form form={paymentForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Sales Invoice Reference"
                  name="sales_invoice_ref"
                >
                  <Input placeholder="Enter invoice reference" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Sales Invoice Code"
                  name="sales_invoice_code"
                >
                  <Input placeholder="Enter invoice code" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                    label="Invoice Outstanding Amount"
                    name="invoice_outstanding_amount"
                  >
                    <InputNumber
                      placeholder="0" 
                      min={0}
                      style={{ width: '100%' }}
                      formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
                    />
                  </Form.Item>
              </Col>
               <Col span={12}>
              </Col>
              <Col span={12}>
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
                    parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
                  />
                </Form.Item>
              </Col>
                <Col span={12}>
        <Form.Item
          label="Payment Total Amount"
          name="payment_total_amount"
        >
          <InputNumber 
            placeholder="0" 
            min={0}
            style={{ width: '100%' }}
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
          />
        </Form.Item>
      </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Delivery Note Reference"
                  name="delivery_note_ref"
                >
                  <Input placeholder="Enter delivery note reference" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Delivery Note Code"
                  name="delivery_note_code"
                >
                  <Input placeholder="Enter delivery note code" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                    label="Delivery Note Amount"
                    name="delivery_note_amount"
                  >
                    <InputNumber 
                      placeholder="0" 
                      min={0}
                      style={{ width: '100%' }}
                      formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
                    />
                  </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Mode of Payment"
                  name="mode_of_payment"
                  rules={[{ required: true, message: 'Please select mode of payment!' }]}
                >
                  <Select placeholder="Select mode of payment">
                    <Select.Option value="Cash">Cash</Select.Option>
                    <Select.Option value="Transfer">Transfer</Select.Option>
                    <Select.Option value="Giro">Giro</Select.Option>
                    <Select.Option value="Credit Card">Credit Card</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

        <Row gutter={16}>
  <Col span={12}>
    <Form.Item
      label="Bank"
      name="bank"
    >
      <Select
        placeholder="Select bank"
        showSearch
        allowClear
        optionFilterProp="children"
        loading={banksLoading}
        onSearch={handleBankSearch}
        filterOption={false}
        notFoundContent={banksLoading ? <Spin size="small" /> : 'No banks found'}
      >
        {banks?.map((bank: Bank) => (
          <Select.Option key={bank.name} value={bank.name}>
            {bank.name}
          </Select.Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
  <Col span={12}>
    <Form.Item
      label="Bank Account"
      name="bank_account"
    >
      <Select
        placeholder="Select bank account"
        showSearch
        allowClear
        optionFilterProp="children"
        loading={bankAccountsLoading}
        onSearch={handleBankAccountSearch}
        filterOption={false}
        notFoundContent={
          bankAccountsLoading 
            ? <Spin size="small" /> 
            : 'No bank accounts found'
        }
      >
        {bankAccounts?.map((account: BankAccount) => (
          <Select.Option key={account.name} value={account.name}>
            {account.account_name} - {account.account_number}
          </Select.Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
</Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Payment Reference"
                  name="payment_reference"
                >
                  <Input placeholder="Enter payment reference" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Payment Date"
                  name="payment_date"
                  rules={[{ required: true, message: 'Please select payment date!' }]}
                >
                  <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Giro Due Date"
                  name="giro_due_date"
                >
                  <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                </Form.Item>
              </Col>
            </Row>
              <Row gutter={16}>
<Col span={12}>
  <Form.Item
    label="Additional Cost Type"
    name="additional_cost_type"
  >
    <Select
      placeholder="Pilih Additional Cost Type"
      showSearch
      optionFilterProp="children"
    >
      <Select.Option value="CA1100 - Materai">CA1100 - Materai</Select.Option>
      <Select.Option value="CA1500 - Biaya PO/Admin">CA1500 - Biaya PO/Admin</Select.Option>
      <Select.Option value="CA1900 - Biaya Adm Bad Debts">CA1900 - Biaya Adm Bad Debts</Select.Option>
      <Select.Option value="CA2200 - Biaya Transfer">CA2200 - Biaya Transfer</Select.Option>
      <Select.Option value="II0103 - Selisih Harga">II0103 - Selisih Harga</Select.Option>
      <Select.Option value="II0105 - Selisih Bayar">II0105 - Selisih Bayar</Select.Option>
    </Select>
  </Form.Item>
</Col>
      <Col span={12}>
        <Form.Item
          label="Additional Cost Amount"
          name="additional_cost_amount"
        >
          <InputNumber 
            placeholder="0"
            style={{ width: '100%' }}
            formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
          />
        </Form.Item>
      </Col>
    </Row>


<Row gutter={16}>
  <Col span={12}>
    <Form.Item
      label="Customer Reference"
      name="customer_ref"
    >
      <Input placeholder="Enter customer reference" />
    </Form.Item>
  </Col>
  <Col span={12}>
    <Form.Item
      label="Payment Total Amount"
      name="payment_total_amount"
    >
      <InputNumber 
        placeholder="0" 
        min={0}
        style={{ width: '100%' }}
        formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
        parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
      />
    </Form.Item>
  </Col>
</Row>

<Row gutter={16}>
  <Col span={12}>
    <Form.Item
      label="Additional Cost Amount"
      name="additional_cost_amount"
    >
      <InputNumber 
        placeholder="0"
        style={{ width: '100%' }}
        formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
        parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
      />
    </Form.Item>
  </Col>
</Row>
          </Form>
        </FormModal>

        {/* Unpaid Form Modal */}
        <FormModal     
          isOpen={isEditingUnpaid}
          onClose={handleCancelUnpaid}
          onSave={handleSaveUnpaid}
          title={editingUnpaidIndex !== null ? 'Edit Unpaid' : 'Add Unpaid'}
          saveButtonText={editingUnpaidIndex !== null ? 'Update Unpaid' : 'Add Unpaid'}
          width={600}
          loading={false}
          isDark={isDark}
        >
          <Form form={unpaidForm} layout="vertical">
            <Form.Item
              label="Sales Invoice Reference"
              name="sales_invoice_ref"
            >
              <Input placeholder="Enter invoice reference" />
            </Form.Item>

            <Form.Item
              label="Sales Invoice Code"
              name="sales_invoice_code"
            >
              <Input placeholder="Enter invoice code" />
            </Form.Item>
          </Form>
        </FormModal>

        {/* Breakdown Form Modal */}
        <FormModal     
          isOpen={isEditingBreakdown}
          onClose={handleCancelBreakdown}
          onSave={handleSaveBreakdown}
          title={editingBreakdownIndex !== null ? 'Edit Breakdown' : 'Add Breakdown'}
          saveButtonText={editingBreakdownIndex !== null ? 'Update Breakdown' : 'Add Breakdown'}
          width={700}
          loading={false}
          isDark={isDark}
        >
          <Form form={breakdownForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Denomination Type"
                  name="denomination_type"
                  rules={[{ required: true, message: 'Please select denomination type!' }]}
                >
                  <Select placeholder="Select denomination type">
                    <Select.Option value="Coin">Coin</Select.Option>
                    <Select.Option value="Note">Note</Select.Option>
                    <Select.Option value="Paper">Paper</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Denomination Value"
                  name="denomination_value"
                  rules={[{ required: true, message: 'Please input denomination value!' }]}
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                    formatter={value => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => (value ? value.replace(/Rp\s?|(,*)/g, '') : '') as any}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Declared Quantity"
                  name="declared_qty"
                  rules={[{ required: true, message: 'Please input declared quantity!' }]}
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Verified Quantity"
                  name="verified_qty"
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
                  label="Is Matched"
                  name="is_matched"
                  valuePropName="checked"
                >
                  <Switch
                    checkedChildren="Yes"
                    unCheckedChildren="No"
                    onChange={(checked) => breakdownForm.setFieldsValue({ is_matched: checked ? 1 : 0 })}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default AddECashPage;