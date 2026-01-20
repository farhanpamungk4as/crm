import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, DollarSign, FileText, Calendar, Building2 } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, Switch, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber, DatePicker } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, CopyOutlined, ReloadOutlined  } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useLocation, useMatch, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchECashByName, clearSelectedECash, updateECash, submitECash, createECash, cancelECash } from '../../store/slices/eCashSlice';
import type { ECashUpdateRequest, ECashPayment, ECashUnpaid, ECashBreakdown } from '../../types/eCash';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import dayjs from 'dayjs';
import { fetchBranches } from '../../store/slices/branchSlice';
import type { Branch } from '../../types/branch';
import type { MenuProps } from 'antd';
import ActionDropdown from '../../components/ActionDropdown';
import { CheckCircle } from 'lucide-react';
import { fetchSalesPersons, fetchSalesPersonByName } from '../../store/slices/salesPersonSlice';
import type { SalesPerson } from '../../types/salesPerson';
import { fetchPJPs } from '../../store/slices/pjpSlice';
import type { PJP, CustomerStop } from '../../types/pjp';
import { fetchBanks } from '../../store/slices/bankSlice';
import { fetchBankAccounts } from '../../store/slices/bankAccountSlice';
import type { Bank } from '../../types/bank';
import type { BankAccount } from '../../types/bankAccount';
// Tambahkan di bagian import dari store slices (sekitar baris 15)
import { fetchComments, createComment } from '../../store/slices/commentSlice';
import type { Comment, CommentRequest } from '../../types/comment';

// Tambahkan di bagian import icons (sudah ada MessageOutlined? skip jika sudah ada)
import { MessageOutlined } from '@ant-design/icons';


const EditECashPage: React.FC = () => {
  const navigate = useNavigate();
  const params = useParams();
  const { branches } = useAppSelector((state: any) => state.branch);

  const { id } = useParams<{ id: string }>();
  const numericId = Number(id);


  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedECash, loading, error } = useAppSelector((state: any) => state.eCash);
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
  const [isSubmitting, setIsSubmitting] = useState(false);
    const { salesPersons, loading: salesPersonsLoading } = useAppSelector((state) => state.salesPerson);
  const [collectorSearchValue, setCollectorSearchValue] = useState('');
  const [selectedBranchCode, setSelectedBranchCode] = useState<string>('');
  // Tambahkan di bagian useAppSelector (setelah salesPersons)
const { pjps, loading: pjpsLoading } = useAppSelector((state) => state.pjp);
const [isDuplicateMode, setIsDuplicateMode] = useState(false);
const [originalECashName, setOriginalECashName] = useState('');

// Tambahkan state baru (setelah state lainnya)
const [selectedPJP, setSelectedPJP] = useState<PJP | null>(null);
const [pjpSearchValue, setPjpSearchValue] = useState('');
// Sudah ada di line ~64, tapi perlu update:
const [promoSyncStatus, setPromoSyncStatus] = useState("none");

// Tambahkan state untuk promotion_result
const [promotionResult, setPromotionResult] = useState("");
const { banks, loading: banksLoading } = useAppSelector((state) => state.bank);
const { bankAccounts, loading: bankAccountsLoading } = useAppSelector((state) => state.bankAccount);
const [bankSearchValue, setBankSearchValue] = useState('');
const [bankAccountSearchValue, setBankAccountSearchValue] = useState('');

const [isCancelling, setIsCancelling] = useState(false); // ✅ NEW
// Tambahkan setelah state lainnya (sekitar baris 75)
const [commentForm] = Form.useForm();
const [isAddingComment, setIsAddingComment] = useState(false);

// Tambahkan di Redux State section (sekitar baris 50)
const { comments, loading: commentsLoading } = useAppSelector((state) => state.comment);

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
  if (numericId) {
    console.log('🔍 Fetching e-cash with ID:', numericId);
    
    dispatch(fetchECashByName(numericId))
      .unwrap()
      .then((result) => {
        console.log('✅ Fetch Success:', result);
        console.log('📦 Full Response:', JSON.stringify(result, null, 2));
      })
      .catch((error) => {
        console.error('❌ Fetch Error:', error);
      });
  }

  
  
  return () => {
    dispatch(clearSelectedECash());
  };
}, [numericId, dispatch]);

useEffect(() => {
  dispatch(fetchPJPs({ limit: 1000 }));
  dispatch(fetchBanks({ limit: 1000 }));
  dispatch(fetchBankAccounts({ limit: 1000 }));
}, [dispatch]);

  useEffect(() => {
      dispatch(fetchBranches({})); // Fetch all branches
    }, []);

  // GANTI useEffect yang sudah ada untuk selectedECash
useEffect(() => {
  if (selectedECash) {
    form.setFieldsValue({
      name: selectedECash.name || '',
      posting_date: selectedECash.posting_date ? dayjs(selectedECash.posting_date) : null,
      docstatus_id: selectedECash.docstatus_id || 0,
      branch_code: selectedECash.branch_code || '',
      branch_ref: selectedECash.branch_ref || '',
      is_created_manually: selectedECash.is_created_manually || 0,
      collector_ref: selectedECash.collector_ref || '',
      employee_ref: selectedECash.employee_ref || '', // ✅ TAMBAHKAN
      employee_name: selectedECash.employee_name || '',
      sync_status: selectedECash.sync_status || '',
      pjp_id: selectedECash.pjp_id || undefined, // Tambahkan ini
      collector_name: selectedECash.collector_name || '',
      pjp_name: selectedECash.pjp_name || '',
      user_type: selectedECash.user_type || '',

      
    });

    // Set selectedBranchCode untuk collector filter
    if (selectedECash.branch_code) {
      setSelectedBranchCode(selectedECash.branch_code);
      dispatch(fetchSalesPersons({ 
        limit: 1000, 
        department: 'Kolektor - UDN',
        branch_code: selectedECash.branch_code 
      }));
    }

    // Set selectedPJP jika ada pjp_id
    if (selectedECash.pjp_id && pjps.length > 0) {
      const pjp = pjps.find((p: PJP) => p.id === selectedECash.pjp_id);
      if (pjp) {
        setSelectedPJP(pjp);
      }
    }

    if (selectedECash.payments && Array.isArray(selectedECash.payments)) {
      setPayments(selectedECash.payments);
    }
    
    if (selectedECash.unpaids && Array.isArray(selectedECash.unpaids)) {
      setUnpaids(selectedECash.unpaids);
    }
    
    if (selectedECash.breakdowns && Array.isArray(selectedECash.breakdowns)) {
      setBreakdowns(selectedECash.breakdowns);
    }
  }
}, [selectedECash, form, pjps, dispatch]);

useEffect(() => {
  if (selectedECash?.name) {
    dispatch(fetchComments({
      entity_type: 'E-Cash',  // ✅ ENTITY TYPE UNTUK E-CASH
      entity_ref: selectedECash.name,
    }));
  }
}, [selectedECash?.name, dispatch]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<ECashUpdateRequest> = {
        id: selectedECash?.id || 0,
        name: values.name,
        posting_date: values.posting_date ? dayjs(values.posting_date).format('YYYY-MM-DD') : '',
        docstatus_id: values.docstatus_id,
        branch_code: values.branch_code,
        branch_ref: values.branch_ref,
        is_created_manually: values.is_created_manually ? 1 : 0,
        collector_ref: values.collector_ref,
        employee_ref: values.employee_ref, // ✅ TAMBAHKAN
        employee_name: values.employee_name, // ✅ TAMBAHKAN
        collector_name: values.collector_name,
        sync_status: values.sync_status,
        pjp_id: values.pjp_id,
        created_at: selectedECash?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        payments: payments,
        unpaids: unpaids,
        breakdowns: breakdowns,
        pjp_name: values.pjp_name,
        user_type: 'Collector',
      };
      
      await dispatch(updateECash({ 
        id: selectedECash?.id || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'E-Cash Updated Successfully',
        message: `E-Cash "${values.name}" has been updated successfully.`,
      });
      
      message.success('E-Cash updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update e-cash data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update e-cash');
    } finally {
      setIsSaving(false);
    }
  };

  // Handler untuk search Bank
const handleBankSearch = (value: string) => {
  setBankSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchBanks({ limit: 50, name: value }));
  } else if (!value) {
    dispatch(fetchBanks({ limit: 1000 }));
  }
};

// Handler untuk search Bank Account
const handleBankAccountSearch = (value: string) => {
  setBankAccountSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchBankAccounts({ limit: 50, name: value }));
  } else if (!value) {
    dispatch(fetchBankAccounts({ limit: 1000 }));
  }
};

  const handleCancelEdit = () => {
  navigate('/dashboard/e-cash/e-cash-list');
};

const handleCancelECash = async () => {
  try {
    setIsCancelling(true);
    
    await dispatch(cancelECash(selectedECash?.id || 0)).unwrap();

    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'E-Cash Cancelled Successfully',
      message: `E-Cash "${selectedECash?.name}" has been cancelled successfully.`,
    });
    
    message.success('E-Cash cancelled successfully!');
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Cancel Failed',
      message: 'Failed to cancel e-cash.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during cancel.',
    });
    message.error(err?.message || 'Failed to cancel e-cash');
  } finally {
    setIsCancelling(false);
  }
};

  const handleBranchSearch = (value: string) => {
        setBranchSearchValue(value);
        if (value && value.length >= 2) {
          dispatch(fetchBranches({ limit: 50, name: value }));
        } else if (!value) {
          dispatch(fetchBranches({ limit: 1000 }));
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
      

      // ✅ ADD: Helper function untuk check cooldown period
const canResubmitAfterCooldown = (updatedAt: string): boolean => {
  const lastUpdate = new Date(updatedAt);
  const now = new Date();
  const diffInMinutes = (now.getTime() - lastUpdate.getTime()) / (1000 * 60);
  return diffInMinutes > 5; // TRUE = sudah lewat cooldown (>5 menit)
};

  // Tambahkan setelah handleCancel function
const handleSubmit = async () => {
  try {
    const docstatus = form.getFieldValue('docstatus_id');
    const lastUpdate = selectedECash?.updated_at;
    
    // ✅ VALIDASI: Jika sudah submitted (docstatus = 1)
    if (docstatus === 1) {
      // ✅ VALIDASI 1: Cooldown Period - harus sudah >5 menit
      if (!lastUpdate || !canResubmitAfterCooldown(lastUpdate)) {
        const lastUpdateTime = lastUpdate ? new Date(lastUpdate).toLocaleString() : 'Unknown';
        const timeSinceUpdate = lastUpdate 
          ? Math.round((new Date().getTime() - new Date(lastUpdate).getTime()) / (1000 * 60))
          : 0;
        
        const remainingMinutes = Math.max(0, 5 - timeSinceUpdate);
        
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Cannot Re-Submit E-Cash',
          message: 'Please wait before re-submitting',
          error: `Last Update: ${lastUpdateTime}\nTime Since Update: ${timeSinceUpdate} minute(s)\nRemaining Cooldown: ${remainingMinutes} minute(s)\n\n⏱️ Re-submission is only allowed after 5 minutes from the last update to prevent duplicate submissions.\n\nPlease wait ${remainingMinutes} more minute(s) before attempting to re-submit.`,
        });
        return;
      }
      
      message.info('Re-submitting E-Cash...');
    }
    
    setIsSubmitting(true);
    
    await dispatch(submitECash(selectedECash?.id || 0)).unwrap();

    const submitType = docstatus === 1 ? 're-submitted' : 'submitted';

    setModalConfig({
      isOpen: true,
      type: 'success',
      title: `E-Cash ${docstatus === 1 ? 'Re-Submitted' : 'Submitted'} Successfully`,
      message: `E-Cash "${selectedECash?.name}" has been ${submitType} successfully.`,
    });
    
    message.success(`E-Cash ${submitType} successfully!`);
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Submit Failed',
      message: 'Failed to submit e-cash.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during submit.',
    });
    message.error(err?.message || 'Failed to submit e-cash');
  } finally {
    setIsSubmitting(false);
  }
};

// ✅ NEW: Switch to Duplicate Mode
const handleSwitchToDuplicateMode = () => {
  try {
    // Save original name
    setOriginalECashName(form.getFieldValue('name'));
    
    // Update form fields untuk duplicate
    form.setFieldsValue({
      // CLEAR: name (akan auto-generate saat create)
      name: undefined,
      
      // RESET: docstatus_id to Draft
      docstatus_id: 0,
      
      // RESET: sync_status
      sync_status: 'pending',
    });
    
    // Switch to duplicate mode
    setIsDuplicateMode(true);
    
    message.success({
      content: 'Switched to duplicate mode. You can now edit and create a new E-Cash.',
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
    if (selectedECash) {
      form.setFieldsValue({
        name: selectedECash.name || originalECashName,
        docstatus_id: selectedECash.docstatus_id || 0,
        sync_status: selectedECash.sync_status || 'pending',
      });
    }
    
    setIsDuplicateMode(false);
    
    message.info('Cancelled duplicate mode. Returned to edit mode.');
    
  } catch (err: any) {
    console.error('Error cancelling duplicate mode:', err);
    message.error('Failed to cancel duplicate mode');
  }
};

// ✅ NEW: Create New E-Cash (from duplicate mode)
const handleCreateFromDuplicate = async () => {
  try {
    const values = await form.validateFields();
    setIsSaving(true);
    
    const payload: Partial<ECashUpdateRequest> = {
      // name dikosongkan agar auto-generate di backend
      name: undefined,
      posting_date: values.posting_date ? dayjs(values.posting_date).format('YYYY-MM-DD') : '',
      docstatus_id: 0, // Always draft for new
      branch_code: values.branch_code,
      branch_ref: values.branch_ref,
      is_created_manually: values.is_created_manually ? 1 : 0,
      collector_ref: values.collector_ref,
      employee_ref: values.employee_ref, // ✅ TAMBAHKAN
      employee_name: values.employee_name,
      sync_status: 'pending',
      pjp_id: values.pjp_id,
      pjp_name: values.pjp_name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      payments: payments,
      unpaids: unpaids,
      breakdowns: breakdowns,
    };

    const response = await dispatch(createECash(payload)).unwrap();

  
    
    const newECashId = response?.id;

    if (newECashId) {
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'New E-Cash Created Successfully',
        message: `A new E-Cash has been created from "${originalECashName}". Redirecting...`,
      });
              navigate(`/dashboard/e-cash/e-cash-list/${newECashId}/edit-e-cash`);
      
      // Redirect ke halaman edit E-Cash baru setelah modal ditutup

    } else {
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'New E-Cash Created Successfully',
        message: `A new E-Cash has been created from "${originalECashName}".`,
      });
    }
    
    message.success('New E-Cash created successfully!');
  } catch (err: any) {
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Creation Failed',
      message: 'Failed to create new E-Cash.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
    });
    message.error(err?.message || 'Failed to create new E-Cash');
  } finally {
    setIsSaving(false);
  }
};

// Tambahkan setelah handleSubmit function
// GANTI SELURUH actionMenuItems dengan ini:
const actionMenuItems: MenuProps['items'] = isDuplicateMode ? [
  // ========================================
  // DUPLICATE MODE - Hanya bisa Create
  // ========================================
  {
    key: 'create',
    label: 'Create E-Cash',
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
    disabled: isSaving || isSubmitting || selectedECash?.docstatus_id === 1,
    onClick: handleSave,
  },
  {
    key: 'submit',
    label: (() => {
      const docstatus = form.getFieldValue('docstatus_id');
      const lastUpdate = selectedECash?.updated_at;
      
      if (docstatus === 1) {
        const canResubmit = lastUpdate && canResubmitAfterCooldown(lastUpdate);
        return canResubmit ? 'Re-Submit E-Cash' : 'Submitted';
      }
      
      return 'Submit E-Cash';
    })(),
    icon: (() => {
      const docstatus = form.getFieldValue('docstatus_id');
      const lastUpdate = selectedECash?.updated_at;
      
      if (docstatus === 1) {
        const canResubmit = lastUpdate && canResubmitAfterCooldown(lastUpdate);
        return canResubmit ? <ReloadOutlined /> : <CheckCircle className="w-4 h-4" />;
      }
      
      return <CheckCircle className="w-4 h-4" />;
    })(),
    disabled: (() => {
      const docstatus = form.getFieldValue('docstatus_id');
      const lastUpdate = selectedECash?.updated_at;
      
      if (docstatus === 1) {
        // Jika sudah submitted, cek apakah bisa re-submit
        const canResubmit = lastUpdate && canResubmitAfterCooldown(lastUpdate);
        return !canResubmit; // Disable jika TIDAK bisa re-submit
      }
      
      return isSaving || isSubmitting;
    })(),
    onClick: () => {
      const docstatus = form.getFieldValue('docstatus_id');
      const lastUpdate = selectedECash?.updated_at;
      
      if (docstatus === 1 && (!lastUpdate || !canResubmitAfterCooldown(lastUpdate))) {
        const timeSinceUpdate = lastUpdate 
          ? Math.round((new Date().getTime() - new Date(lastUpdate).getTime()) / (1000 * 60))
          : 0;
        const remainingMinutes = Math.max(0, 5 - timeSinceUpdate);
        
        message.warning({
          content: `Cannot re-submit yet. Please wait ${remainingMinutes} more minute(s).`,
          duration: 5,
        });
        return;
      }
      
      handleSubmit();
    },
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
  {
    type: 'divider',
  },
  {
    key: 'cancel-ecash',
    label: selectedECash?.docstatus_id === 2 ? 'Cancelled' : 'Cancel E-Cash',
    icon: <X className="w-4 h-4" />,
    danger: true,
    disabled:  selectedECash?.docstatus_id === 2,
    onClick: handleCancelECash,
  },
  
];

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  // Payment handlers
  const handleAddPayment = () => {
    paymentForm.resetFields();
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

  const handleCollectorChange = async (collectorName: string) => {
    try {
      message.loading({ content: 'Loading collector details...', key: 'collectorLoad' });
      
      const collector = await dispatch(fetchSalesPersonByName(collectorName)).unwrap();
      
      if (collector) {
        form.setFieldsValue({
          collector_ref: collector.name,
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

  // Tambahkan setelah handleCollectorSearch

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
    
    // Cek properti branch yang tersedia
    const branchRef = pjp.branch_ref;
    const branchName = pjp.branch_name;
    const branchCode = pjp.branch_code;

    form.setFieldsValue({
      employee_ref: null,
      employee_name: null,
    });
    
    console.log('Branch properties:', { branchRef, branchName, branchCode });
    
    // Prioritas: gunakan yang ada untuk fetch branch
    const branchSearchParam = branchName || branchRef || branchCode;
    
    console.log('Branch search param:', branchSearchParam);
    
    if (branchSearchParam) {
      console.log('Fetching branch with param:', branchSearchParam);
      
      dispatch(fetchBranches({ 
        limit: 1000, 
        name: branchSearchParam 
      }))
        .unwrap()
        .then(async (response) => {
          console.log('Fetch branches response:', response);
          console.log('Response data:', response.data);
          console.log('First branch:', response.data?.[0]);
          
          const fetchedBranchCode = response.data?.[0]?.code;
          const fetchedBranchName = response.data?.[0]?.name;
          
          console.log('Extracted branch code:', fetchedBranchCode);
          console.log('Extracted branch name:', fetchedBranchName);
          
          if (fetchedBranchCode) {
            let employeeCode = '';
          let employeeName = '';
            console.log('Branch code found, auto-filling form...');

             if (pjp.salesman_name) {
                        console.log('Fetching employee by name:', pjp.salesman_name);
                        
                        try {
                          const employeeResponse = await dispatch(fetchSalesPersons({ 
                            limit: 1,
                            name: pjp.salesman_name,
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
            
            // Auto-fill dengan branch code yang sudah didapat
            form.setFieldsValue({
              pjp_id: pjp.id,
              pjp_name: pjp.name,
              branch_code: fetchedBranchCode,
              branch_ref: fetchedBranchName,
              collector_ref: pjp.salesman_ref,
              collector_name: pjp.salesman_name,
                          employee_ref: employeeCode || '', // ✅ Employee code
            employee_name: employeeName || pjp.salesman_name || '', // ✅ Employee name
              
            });
            
            console.log('Form values set:', {
              pjp_id: pjp.id,
              pjp_name: pjp.name,
              branch_code: fetchedBranchCode,
              branch_ref: fetchedBranchName,
              collector_ref: pjp.salesman_ref,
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
            
            message.success(`PJP "${pjp.name}" selected. Branch and Salesman auto-filled.`);
            console.log('Success message shown');
          } else {
            console.warn('Branch code not found in response');
            message.warning(`Branch not found.`);
          }
        })
        .catch((error) => {
          console.error('Failed to fetch branch:', error);
          message.error('Failed to fetch branch information.');
        });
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

// Handler untuk clear PJP
const handlePJPClear = () => {
  setSelectedPJP(null);
  form.setFieldsValue({
    pjp_id: undefined,
    pjp_name: undefined,
    branch_code: undefined,
    branch_ref: undefined,
    collector_ref: undefined,
    employee_ref: undefined, // ✅ TAMBAHKAN
    employee_name: undefined, // ✅ TAMBAHKAN
  });
  setSelectedBranchCode('');
  
  // Clear payments jika is_created_manually aktif
  const isCreatedManually = form.getFieldValue('is_created_manually');
  if (isCreatedManually === 1) {
    setPayments([]);
    message.info('Payments cleared because PJP was removed');
  }
};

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
    invoice_outstanding_amount: stop.outstanding_amount || 0, // kalau belum ada outstanding asli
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

  // ==================== COMMENT HANDLER ====================
// Tambahkan setelah handleCancelBreakdown (sekitar baris 700)
const handleAddComment = async () => {
  try {
    const values = await commentForm.validateFields();
    
    const payload: CommentRequest = {
      comment_type: values.comment_type || 'Comment',
      comment_email: values.comment_email || '',
      entity_type: 'E-Cash',  // ✅ ENTITY TYPE UNTUK E-CASH
      entity_ref: selectedECash?.name || '',
      content: values.content,
    };
    
    await dispatch(createComment(payload)).unwrap();
    
    message.success('Comment added successfully');
    commentForm.resetFields();
    setIsAddingComment(false);
    
    // Refresh comments
    dispatch(fetchComments({
      entity_type: 'E-Cash',  // ✅ ENTITY TYPE UNTUK E-CASH
      entity_ref: selectedECash?.name || '',
    }));
  } catch (error: any) {
    message.error(error?.message || 'Failed to add comment');
  }
};

  const paymentColumns = [
    {
      title: 'Sales Invoice',
      dataIndex: 'sales_invoice_ref',
      key: 'sales_invoice_ref',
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

  if (loading && !selectedECash) {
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
          onClick={handleCancelEdit}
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
            {isDuplicateMode ? 'Create New E-Cash (Duplicate)' : 'Edit E-Cash'}
          </h1>
          <p style={{ 
            fontSize: '14px',
            color: 'var(--theme-text-secondary)'
          }}>
            {isDuplicateMode 
              ? `Creating new E-Cash from "${originalECashName}"` 
              : 'Update e-cash information and payment details'
            }
          </p>
        </div>
      </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                 {/* Action Buttons - REPLACE EXISTING BUTTONS */}
<div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
  <button
    onClick={handleCancelEdit}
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
  saveButtonDisabled={isDuplicateMode 
    ? isSaving 
    : (isSaving || isSubmitting || selectedECash?.docstatus_id === 1)
  }
  saveButtonLoading={isSaving}
  
  // ✅ Cancel Button
  showCancelButton={true}
  
  // ✅ Dropdown (More Actions)
  items={actionMenuItems}
  buttonText="More"
  buttonType="default"
  loading={isSaving || isSubmitting || isCancelling}
/>
</div>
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
                      {/* PJP Selection - Tambahkan SEBELUM Row Branch */}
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
        onClear={handlePJPClear}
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
                     {/* GANTI Row Branch yang sudah ada */}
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
                                tooltip="Collectors filtered by selected branch"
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
                                  disabled={!selectedBranchCode}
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
      placeholder={selectedECash?.employee_ref ? selectedECash?.employee_ref  : "Employee Reference (auto-filled)"} 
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
        placeholder={selectedECash?.employee_name ? selectedECash?.employee_name : "Employee Name auto-filled)"} 
        size="large" 
        readOnly
      />
    </Form.Item>
  </Col>

                        <Col span={12}>
                      <Form.Item label="Document Status" name="docstatus">
                       <Form.Item noStyle shouldUpdate>
                         {({ getFieldValue }) => {
                           const status = getFieldValue('docstatus_id');
                           
                           // Determine status details
                           const getStatusConfig = (docstatus: number) => {
                             switch(docstatus) {
                               case 1:
                                 return {
                                   label: 'Submitted',
                                   color: 'emerald',
                                   bgColor: 'var(--theme-emerald-50, #ecfdf5)',
                                   textColor: 'var(--theme-emerald-900, #064e3b)',
                                   borderColor: 'var(--theme-emerald-500)',
                                   dotColor: 'var(--theme-emerald-500)'
                                 };
                               case 2:
                                 return {
                                   label: 'Cancelled',
                                   color: 'red',
                                   bgColor: 'var(--theme-red-50, #fef2f2)',
                                   textColor: 'var(--theme-red-900, #7f1d1d)',
                                   borderColor: 'var(--theme-red-500)',
                                   dotColor: 'var(--theme-red-500)'
                                 };
                               default: // 0
                                 return {
                                   label: 'Draft',
                                   color: 'yellow',
                                   bgColor: 'var(--theme-bg-tertiary)',
                                   textColor: 'var(--theme-text-primary)',
                                   borderColor: 'var(--theme-yellow-500)',
                                   dotColor: 'var(--theme-yellow-500)'
                                 };
                             }
                           };
                           
                           const config = getStatusConfig(status);
                           
                           return (
                             <div style={{ 
                               padding: '8px 12px',
                               borderRadius: '6px',
                               display: 'inline-flex',
                               alignItems: 'center',
                               gap: '8px',
                               background: config.bgColor,
                               color: config.textColor,
                               border: `2px solid ${config.borderColor}`,
                               fontWeight: 600,
                               fontSize: '14px'
                             }}>
                               <span style={{
                                 width: '8px',
                                 height: '8px',
                                 borderRadius: '50%',
                                 background: config.dotColor
                               }} />
                               {config.label}
                             </div>
                           );
                         }}
                       </Form.Item>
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
                      <Row gutter={16}>
                        {/* GANTI Form.Item Created Manually yang sudah ada */}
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
    label="Sync Status"
    name="sync_status"
    initialValue="collector"
  >
    <Select disabled size="large">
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
                    />
                     {payments.length > 0 && (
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
              value={`Rp ${(selectedECash?.all_transfer_payment_nominal || 0).toLocaleString('id-ID')}`}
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
              value={`Rp ${(selectedECash?.all_giro_payment_nominal || 0).toLocaleString('id-ID')}`}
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
              value={`Rp ${(selectedECash?.all_giro_applied_nominal || 0).toLocaleString('id-ID')}`}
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
              value={`Rp ${(selectedECash?.grand_total || 0).toLocaleString('id-ID')}`}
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
              value={`Rp ${(selectedECash?.all_cash_applied_nominal || 0).toLocaleString('id-ID')}`}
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
              value={`Rp ${(selectedECash?.cash_different_amount || 0).toLocaleString('id-ID')}`}
              size="large"
              readOnly
              style={{ 
                background: (selectedECash?.cash_different_amount || 0) === 0 
                  ? (isDark ? 'rgba(63, 185, 80, 0.1)' : 'rgba(63, 185, 80, 0.05)')
                  : (isDark ? 'rgba(248, 81, 73, 0.1)' : 'rgba(248, 81, 73, 0.05)'),
                color: (selectedECash?.cash_different_amount || 0) === 0 
                  ? 'var(--theme-emerald-500)' 
                  : 'var(--theme-red-500)',
                fontWeight: 600,
                border: `1px solid ${
                  (selectedECash?.cash_different_amount || 0) === 0 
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
              value={`${selectedECash?.all_quantity_matched || 0} / ${breakdowns.length} items`}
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
                  <Card 
  title={
    <span>
      <MessageOutlined className="w-5 h-5 inline mr-2" />
      Activity
    </span>
  }
  style={{ 
    borderRadius: '12px', 
    marginTop: '25px',
    overflow: 'hidden',
    maxWidth: '100%',
  }}
  bodyStyle={{
    maxHeight: '600px',
    overflowY: 'auto',
    overflowX: 'hidden',
    padding: '16px',
  }}
  extra={
    <Button 
      type="primary" 
      icon={<PlusOutlined />} 
      onClick={() => setIsAddingComment(true)}
      disabled={isDuplicateMode ? false : selectedECash?.docstatus_id === 1}
    >
      Add Comment
    </Button>
  }
>
  {/* Add Comment Form */}
  {isAddingComment && (
    <div style={{ 
      marginBottom: '16px', 
      padding: '16px', 
      background: 'var(--theme-bg-tertiary)',
      borderRadius: '8px',
      maxWidth: '100%',
    }}>
      <Form form={commentForm} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Comment Type"
              name="comment_type"
              initialValue="Comment"
            >
              <Select placeholder="Select type">
                <Select.Option value="Comment">Comment</Select.Option>
                <Select.Option value="Info">Info</Select.Option>
                <Select.Option value="Warning">Warning</Select.Option>
                <Select.Option value="Note">Note</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Email (Optional)"
              name="comment_email"
            >
              <Input placeholder="Enter email" type="email" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          label="Comment"
          name="content"
          rules={[{ required: true, message: 'Please enter comment!' }]}
        >
          <Input.TextArea 
            rows={4} 
            placeholder="Write your comment here..."
            maxLength={1000}
            showCount
          />
        </Form.Item>
        <Space>
          <Button type="primary" onClick={handleAddComment}>
            Submit Comment
          </Button>
          <Button onClick={() => {
            setIsAddingComment(false);
            commentForm.resetFields();
          }}>
            Cancel
          </Button>
        </Space>
      </Form>
    </div>
  )}

  {/* Comments List */}
  <Spin spinning={commentsLoading}>
    {comments && comments.length > 0 ? (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '12px',
        maxWidth: '100%',
        overflow: 'hidden',
      }}>
        {comments.map((comment: Comment) => (
          <div 
            key={comment.id}
            style={{
              padding: '12px',
              background: 'var(--theme-bg-tertiary)',
              borderRadius: '8px',
              borderLeft: `3px solid ${
                comment.comment_type === 'Warning' ? '#faad14' :
                comment.comment_type === 'Info' ? '#1890ff' :
                comment.comment_type === 'Note' ? '#52c41a' :
                '#8b949e'
              }`,
              maxWidth: '100%',
              overflow: 'hidden',
              wordBreak: 'break-word',
            }}
          >
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '8px',
              flexWrap: 'wrap',
              gap: '8px',
            }}>
              <Space wrap>
                <span style={{ 
                  fontWeight: 600,
                  color: 'var(--theme-text-primary)',
                  wordBreak: 'break-word',
                }}>
                  {comment.created_by || 'Unknown User'}
                </span>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  background: comment.comment_type === 'Warning' ? '#fff7e6' :
                             comment.comment_type === 'Info' ? '#e6f7ff' :
                             comment.comment_type === 'Note' ? '#f6ffed' :
                             'var(--theme-bg-secondary)',
                  color: comment.comment_type === 'Warning' ? '#faad14' :
                         comment.comment_type === 'Info' ? '#1890ff' :
                         comment.comment_type === 'Note' ? '#52c41a' :
                         'var(--theme-text-secondary)',
                  whiteSpace: 'nowrap',
                }}>
                  {comment.comment_type}
                </span>
              </Space>
              <span style={{ 
                fontSize: '12px',
                color: 'var(--theme-text-secondary)',
                whiteSpace: 'nowrap',
              }}>
                {new Date(comment.created_at).toLocaleString()}
              </span>
            </div>
            
            {/* Content dengan word-break fix */}
            <div style={{ 
              color: 'var(--theme-text-primary)',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              maxWidth: '100%',
              overflow: 'hidden',
            }}>
              {comment.content}
            </div>
            
            {comment.comment_email && (
              <div style={{ 
                marginTop: '8px',
                fontSize: '12px',
                color: 'var(--theme-text-secondary)',
                wordBreak: 'break-all',
                overflow: 'hidden',
              }}>
                📧 {comment.comment_email}
              </div>
            )}
          </div>
        ))}
      </div>
    ) : (
      <div style={{ 
        textAlign: 'center',
        padding: '24px',
        color: 'var(--theme-text-secondary)'
      }}>
        No activity yet. Be the first to comment!
      </div>
    )}
  </Spin>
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
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Grand Total</span>}
                      value={selectedECash?.grand_total || 0}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '20px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Cash Applied</span>}
                      value={selectedECash?.all_cash_applied_nominal || 0}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Transfer Payment</span>}
                      value={selectedECash?.all_transfer_payment_nominal || 0}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Giro Payment</span>}
                      value={selectedECash?.all_giro_payment_nominal || 0}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Cash Different</span>}
                      value={selectedECash?.cash_different_amount || 0}
                      prefix="Rp"
                      valueStyle={{ 
                        color: (selectedECash?.cash_different_amount || 0) !== 0 ? 'var(--theme-red-500)' : 'var(--theme-text-primary)', 
                        fontSize: '16px' 
                      }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  {/* Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Document Status
                    </h3>
                   <Tag 
  color={
    selectedECash?.docstatus_id === 1 
      ? 'success' 
      : selectedECash?.docstatus_id === 2 
      ? 'error' 
      : 'default'
  }
  style={{ 
    width: '100%', 
    padding: '8px 12px',
    fontSize: '14px',
    fontWeight: 600,
    textAlign: 'center'
  }}
>
  {selectedECash?.docstatus_id === 1 
    ? '● Submitted' 
    : selectedECash?.docstatus_id === 2 
    ? '● Cancelled' 
    : '● Draft'}
</Tag>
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
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Matched Qty:</strong> {selectedECash?.all_quantity_matched || 0}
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
                        <strong>Created:</strong> {selectedECash?.created_at ? new Date(selectedECash.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedECash?.updated_at ? new Date(selectedECash.updated_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Sync Status:</strong> {selectedECash?.sync_status || 'N/A'}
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
                    parser={(value?: string) => Number(value!.replace(/Rp\s?|(,*)/g, '')|| 0)}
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
                    parser={(value? : string) => Number(value!.replace(/Rp\s?|(,*)/g, '')|| 0)}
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
        parser={(value?: string) => Number(value?.replace(/Rp\s?|(,*)/g, '') || 0)}
      />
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
        parser={(value?: string) => Number(value?.replace(/Rp\s?|(,*)/g, '') || 0)}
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
                    parser={(value?: string) => Number(value!.replace(/Rp\s?|(,*)/g, '')) || 0 }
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

export default EditECashPage;