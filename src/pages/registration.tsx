// pages/RegistrationPage.tsx
import { useState } from 'react';
import { Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Modal from '../components/Modal';
import { useRegister } from '../hooks/useAuth';
import type { RegisterRequest, RegisterResponse } from '../types/auth';
import { AxiosError } from 'axios';

interface FormData {
  username: string;
  password: string;
  email: string;
  firstName: string;
  middleName: string;
  lastName: string;
  phoneNumber: string;
  country: string;
  state: string;
  city: string;
  address: string;
  zipCode: string;
  company: string;
  userType: string;
  roleName: string;
  emailVerified: boolean;
}

interface ErrorResponse {
  code?: number;
  status?: string;
  message?: string;
  error?: string; // single error message dari backend
  errors?: Record<string, string[]>; // validation errors (jika ada)
}

export default function RegistrationPage() {
  const navigate = useNavigate();
  const { mutate: register, isPending } = useRegister();

  const [formData, setFormData] = useState<FormData>({
    username: '',
    password: '',
    email: '',
    firstName: '',
    middleName: '',
    lastName: '',
    phoneNumber: '',
    country: '',
    state: '',
    city: '',
    address: '',
    zipCode: '',
    company: '',
    userType: '',
    roleName: '',
    emailVerified: true,
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  
  // Modal states
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string; // Detail error dari backend
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: undefined,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'File Too Large',
          message: 'Please choose a smaller file.',
          error: 'File size must be less than 3MB',
        });
        return;
      }

      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Invalid File Type',
          message: 'Please choose a valid image file.',
          error: 'Only JPEG, JPG, PNG, and GIF files are allowed',
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    }

    if (!formData.password.trim()) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }

    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }

    if (!formData.userType) {
      errors.userType = 'User type is required';
    }

    if (!formData.roleName) {
      errors.roleName = 'Role is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Validation Error',
        message: 'Please check the form and try again.',
        error: 'Please fill in all required fields correctly',
      });
      return;
    }

    const registerData: RegisterRequest = {
      username: formData.username,
      password: formData.password,
      email: formData.email,
      first_name: formData.firstName,
      middle_name: formData.middleName || undefined,
      last_name: formData.lastName,
      user_type: formData.userType,
      role_name: formData.roleName,
    };

    register(registerData, {
      onSuccess: (data: RegisterResponse) => {
        setModalConfig({
          isOpen: true,
          type: 'success',
          title: 'User Created Successfully!',
          message: `User "${data.data.username}" has been created successfully with role ${data.data.role_name}.`,
        });
      },
      onError: (error: AxiosError<ErrorResponse>) => {
        console.log('Error response:', error.response?.data); // Debug log
        
        // Handle validation errors (errors object dengan 's')
        if (error.response?.data?.errors) {
          const backendErrors: Record<string, string> = {};
          Object.entries(error.response.data.errors).forEach(([key, messages]) => {
            backendErrors[key] = messages[0];
          });
          setValidationErrors(backendErrors);
        }

        // Tentukan message dan error
        const generalMessage = error.response?.data?.message || 'Registration failed';
        const detailError = error.response?.data?.error || 'Failed to create user. Please try again.';

        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Registration Failed',
          message: generalMessage,
          error: detailError,
        });
      }
    });
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    
    // Jika success, redirect ke user list

  };

  const getErrorMessage = (fieldName: string): string | undefined => {
    return validationErrors[fieldName];
  };

  return (
    <div className="flex h-screen theme-bg-primary">
      <Sidebar activeMenu="App" />

      <div className="flex-1 overflow-auto">
        <Navbar
          userName="J"
          showBackButton={true}
          breadcrumbs={[
            { label: 'Dashboard', path: '/dashboard' },
            { label: 'User', path: '/user' },
            { label: 'Create', path: '/user/create' },
          ]}
        />

        <div className="p-8 max-w-[1400px]">
          <h1 className="text-2xl font-semibold theme-text-primary mb-1">Create a new user</h1>
          
          <div className="flex items-center gap-2 text-sm mb-6 theme-text-secondary">
            <span>Dashboard</span>
            <span>•</span>
            <span>User</span>
            <span>•</span>
            <span>Create</span>
          </div>

          <div className="flex gap-6">
            {/* Left Column - Photo Upload & Email Verified */}
            <div className="w-80 flex-shrink-0 space-y-4">
              {/* Photo Upload Card */}
              <div className="rounded-2xl theme-card border theme-border p-6">
                <div className="flex flex-col items-center py-6">
                  <div className="relative w-32 h-32 mb-6">
                    <div className="w-full h-full rounded-full theme-bg-tertiary flex items-center justify-center overflow-hidden border-2 border-dashed theme-border">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center">
                          <div className="w-12 h-12 rounded-full theme-bg-hover flex items-center justify-center">
                            <Upload className="w-5 h-5 theme-text-tertiary" />
                          </div>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      accept=".jpeg,.jpg,.png,.gif"
                      onChange={handlePhotoUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      id="photo-upload"
                    />
                  </div>
                  <button
                    type="button"
                    className="text-sm theme-text-primary hover:underline font-medium mb-2"
                    onClick={() => document.getElementById('photo-upload')?.click()}
                  >
                    Upload photo
                  </button>
                  <p className="text-xs theme-text-tertiary text-center leading-relaxed">
                    Allowed *.jpeg, *.jpg, *.png, *.gif<br />
                    max size of 3 Mb
                  </p>
                </div>
              </div>

              {/* Email Verified Card */}
              <div className="rounded-2xl theme-card border theme-border p-6">
                <div className="flex items-start justify-between mb-2">
                  <label className="text-sm font-semibold theme-text-primary">Email verified</label>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, emailVerified: !prev.emailVerified }))}
                    className={`relative w-11 h-6 rounded-full transition-colors ${
                      formData.emailVerified ? 'bg-emerald-500' : 'theme-bg-active'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                        formData.emailVerified ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-xs theme-text-secondary leading-relaxed">
                  Disabling this will automatically send the user a verification email
                </p>
              </div>
            </div>

            {/* Right Column - Form Fields */}
            <div className="flex-1 mb-50">
              <div className="rounded-2xl theme-card border theme-border p-8">
                <div className="space-y-6">
                  {/* Row 1: Username & Password */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        Username <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border theme-input text-sm ${
                          getErrorMessage('username') ? 'border-red-500' : 'theme-border'
                        }`}
                        placeholder="Username"
                      />
                      {getErrorMessage('username') && (
                        <p className="text-xs text-red-500 mt-1">{getErrorMessage('username')}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border theme-input text-sm ${
                          getErrorMessage('password') ? 'border-red-500' : 'theme-border'
                        }`}
                        placeholder="Password"
                      />
                      {getErrorMessage('password') && (
                        <p className="text-xs text-red-500 mt-1">{getErrorMessage('password')}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: First name, Middle name, Last name */}
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        First name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border theme-input text-sm ${
                          getErrorMessage('firstName') ? 'border-red-500' : 'theme-border'
                        }`}
                        placeholder="First name"
                      />
                      {getErrorMessage('firstName') && (
                        <p className="text-xs text-red-500 mt-1">{getErrorMessage('firstName')}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        Middle name
                      </label>
                      <input
                        type="text"
                        name="middleName"
                        value={formData.middleName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-lg border theme-border theme-input text-sm"
                        placeholder="Middle name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        Last name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border theme-input text-sm ${
                          getErrorMessage('lastName') ? 'border-red-500' : 'theme-border'
                        }`}
                        placeholder="Last name"
                      />
                      {getErrorMessage('lastName') && (
                        <p className="text-xs text-red-500 mt-1">{getErrorMessage('lastName')}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Email & Role */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        Email address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border theme-input text-sm ${
                          getErrorMessage('email') ? 'border-red-500' : 'theme-border'
                        }`}
                        placeholder="Email address"
                      />
                      {getErrorMessage('email') && (
                        <p className="text-xs text-red-500 mt-1">{getErrorMessage('email')}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        Role <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="roleName"
                        value={formData.roleName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border theme-input text-sm appearance-none ${
                          getErrorMessage('roleName') ? 'border-red-500' : 'theme-border'
                        }`}
                      />
                      {getErrorMessage('roleName') && (
                        <p className="text-xs text-red-500 mt-1">{getErrorMessage('roleName')}</p>
                      )}
                    </div>
                  </div>

                  {/* Row 4: User Type */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium theme-text-secondary mb-2">
                        User Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="userType"
                        value={formData.userType}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border theme-input text-sm appearance-none ${
                          getErrorMessage('userType') ? 'border-red-500' : 'theme-border'
                        }`}
                        style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23999' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center'}}
                      >
                        <option value="">Select user type</option>
                        <option value="system">System</option>
                        <option value="integration">Integration</option>
                        <option value="regular">Regular</option>
                      </select>
                      {getErrorMessage('userType') && (
                        <p className="text-xs text-red-500 mt-1">{getErrorMessage('userType')}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => navigate('/user')}
                    className="px-6 py-2.5 rounded-lg font-medium transition-colors text-sm border theme-border theme-button"
                    disabled={isPending}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isPending}
                    className="theme-button border theme-border px-6 py-2.5 rounded-lg font-medium transition-colors text-sm theme-shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isPending ? 'Creating...' : 'Create user'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <Footer />
      </div>

      {/* Modal Component */}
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
  );
}