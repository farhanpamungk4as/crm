// store/slices/dataImportSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dataImportService } from '../../services/dataImportService';
import type {
  DataImport,
  DataImportResponse,
  FetchDataImportParams,
  DataImportJobResponse,
  DataImportJobStatus,
} from '../../types/dataImport';

interface DataImportState {
  dataImports: DataImport[];
  selectedDataImport: DataImport | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
  uploadProgress: number;
  jobStatus: {
    [jobId: string]: DataImportJobStatus;
  };
  downloadingTemplate: boolean;
}

const initialState: DataImportState = {
  dataImports: [],
  selectedDataImport: null,
  pagination: null,
  loading: false,
  error: null,
  uploadProgress: 0,
  jobStatus: {},
  downloadingTemplate: false,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchDataImports = createAsyncThunk(
  'dataImport/fetchDataImports',
  async (params: FetchDataImportParams = {}, { rejectWithValue }) => {
    try {
      const response = await dataImportService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Data Imports'
      );
    }
  }
);

// Get by ID
export const fetchDataImportById = createAsyncThunk(
  'dataImport/fetchDataImportById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await dataImportService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Data Import'
      );
    }
  }
);

// Upload Quotation
export const uploadQuotationImport = createAsyncThunk(
  'dataImport/uploadQuotationImport',
  async (file: File, { rejectWithValue }) => {
    try {
      const response = await dataImportService.uploadQuotation(file);
      return response;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to upload Quotation import',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Upload E-Cash
export const uploadECashImport = createAsyncThunk(
  'dataImport/uploadECashImport',
  async (file: File, { rejectWithValue }) => {
    try {
      const response = await dataImportService.uploadECash(file);
      return response;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to upload E-Cash import',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Upload PJP
export const uploadPJPImport = createAsyncThunk(
  'dataImport/uploadPJPImport',
  async (file: File, { rejectWithValue }) => {
    try {
      const response = await dataImportService.uploadPJP(file);
      return response;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to upload PJP import',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Start Import
export const startDataImport = createAsyncThunk(
  'dataImport/startDataImport',
  async (jobId: string, { rejectWithValue }) => {
    try {
      const response = await dataImportService.startImport(jobId);
      return response;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to start import';
      return rejectWithValue(message);
    }
  }
);

// Get Job Status
export const fetchJobStatus = createAsyncThunk(
  'dataImport/fetchJobStatus',
  async (jobId: string, { rejectWithValue }) => {
    try {
      const response = await dataImportService.getJobStatus(jobId);
      return { jobId, ...response }; // ✅ Include jobId in return
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch job status'
      );
    }
  }
);

// Cancel Import
export const cancelDataImport = createAsyncThunk(
  'dataImport/cancelDataImport',
  async (id: string, { rejectWithValue }) => {
    try {
      await dataImportService.cancelImport(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to cancel Data Import',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Download Quotation Template
export const downloadQuotationTemplate = createAsyncThunk(
  'dataImport/downloadQuotationTemplate',
  async (_, { rejectWithValue }) => {
    try {
      const blob = await dataImportService.downloadQuotationTemplate();
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'quotation_import_template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return 'quotation';
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to download Quotation template'
      );
    }
  }
);

// Download E-Cash Template
export const downloadECashTemplate = createAsyncThunk(
  'dataImport/downloadECashTemplate',
  async (_, { rejectWithValue }) => {
    try {
      const blob = await dataImportService.downloadECashTemplate();
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'e-cash_import_template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return 'e-cash';
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to download E-Cash template'
      );
    }
  }
);

// Download PJP Template
export const downloadPJPTemplate = createAsyncThunk(
  'dataImport/downloadPJPTemplate',
  async (_, { rejectWithValue }) => {
    try {
      const blob = await dataImportService.downloadPJPTemplate();
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'pjp_import_template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return 'pjp';
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to download PJP template'
      );
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const dataImportSlice = createSlice({
  name: 'dataImport',
  initialState,
  reducers: {
    clearSelectedDataImport: (state) => {
      state.selectedDataImport = null;
    },
    clearDataImportError: (state) => {
      state.error = null;
    },
    setUploadProgress: (state, action) => {
      state.uploadProgress = action.payload;
    },
    updateJobStatus: (state, action) => {
      const jobStatus = action.payload as DataImportJobStatus;
      const jobId = jobStatus.job_id.toString();
      state.jobStatus[jobId] = jobStatus;
    },
    clearJobStatus: (state, action) => {
      const jobId = action.payload;
      delete state.jobStatus[jobId];
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchDataImports.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDataImports.fulfilled, (state, action) => {
        state.loading = false;
        state.dataImports = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchDataImports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchDataImportById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDataImportById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedDataImport = action.payload;
      })
      .addCase(fetchDataImportById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Upload Quotation
    builder
      .addCase(uploadQuotationImport.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.uploadProgress = 0;
      })
      .addCase(uploadQuotationImport.fulfilled, (state, action) => {
        state.loading = false;
        state.uploadProgress = 100;
        // ✅ Store job status with job_id as key
        const jobId = action.payload.data.job_id.toString();
        state.jobStatus[jobId] = {
          job_id: parseInt(action.payload.data.job_id),
          status: action.payload.data.status,
          file_name: '',
          file_size: 0,
          import_type: '',
          created_at: '',
          created_by: '',
          started_at: null,
          completed_at: null,
          logs: null,
          progress: {
            percentage: 0,
            total_rows: 0,
            processed_rows: 0,
            failed_rows: 0,
            skipped_rows: 0,
          },
        };
      })
      .addCase(uploadQuotationImport.rejected, (state, action) => {
        state.loading = false;
        state.uploadProgress = 0;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to upload import';
        } else {
          state.error = (action.payload as string) || 'Failed to upload import';
        }
      });

    // Upload E-Cash
    builder
      .addCase(uploadECashImport.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.uploadProgress = 0;
      })
      .addCase(uploadECashImport.fulfilled, (state, action) => {
        state.loading = false;
        state.uploadProgress = 100;
        const jobId = action.payload.data.job_id.toString();
        state.jobStatus[jobId] = {
          job_id: parseInt(action.payload.data.job_id),
          status: action.payload.data.status,
          file_name: '',
          file_size: 0,
          import_type: '',
          created_at: '',
          created_by: '',
          started_at: null,
          completed_at: null,
          logs: null,
          progress: {
            percentage: 0,
            total_rows: 0,
            processed_rows: 0,
            failed_rows: 0,
            skipped_rows: 0,
          },
        };
      })
      .addCase(uploadECashImport.rejected, (state, action) => {
        state.loading = false;
        state.uploadProgress = 0;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to upload import';
        } else {
          state.error = (action.payload as string) || 'Failed to upload import';
        }
      });

    // Upload PJP
    builder
      .addCase(uploadPJPImport.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.uploadProgress = 0;
      })
      .addCase(uploadPJPImport.fulfilled, (state, action) => {
        state.loading = false;
        state.uploadProgress = 100;
        const jobId = action.payload.data.job_id.toString();
        state.jobStatus[jobId] = {
          job_id: parseInt(action.payload.data.job_id),
          status: action.payload.data.status,
          file_name: '',
          file_size: 0,
          import_type: '',
          created_at: '',
          created_by: '',
          started_at: null,
          completed_at: null,
          logs: null,
          progress: {
            percentage: 0,
            total_rows: 0,
            processed_rows: 0,
            failed_rows: 0,
            skipped_rows: 0,
          },
        };
      })
      .addCase(uploadPJPImport.rejected, (state, action) => {
        state.loading = false;
        state.uploadProgress = 0;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to upload import';
        } else {
          state.error = (action.payload as string) || 'Failed to upload import';
        }
      });

  // Start Import
    builder
      .addCase(startDataImport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startDataImport.fulfilled, (state, action) => {
        state.loading = false;
        const jobId = action.payload.data.job_id.toString();
        // ✅ Update or create job status
        if (state.jobStatus[jobId]) {
          state.jobStatus[jobId].status = 'processing';
        } else {
          state.jobStatus[jobId] = {
            job_id: parseInt(action.payload.data.job_id),
            status: 'processing',
            file_name: '',
            file_size: 0,
            import_type: '',
            created_at: '',
            created_by: '',
            started_at: null,
            completed_at: null,
            logs: null,
            progress: {
              percentage: 0,
              total_rows: 0,
              processed_rows: 0,
              failed_rows: 0,
              skipped_rows: 0,
            },
          };
        }
      })
      .addCase(startDataImport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Job Status
    builder
      .addCase(fetchJobStatus.fulfilled, (state, action) => {
        // ✅ Store with jobId from thunk return
        const jobId = action.payload.jobId;
        const { jobId: _, ...jobStatusData } = action.payload;
        state.jobStatus[jobId] = jobStatusData as DataImportJobStatus;
      })
      .addCase(fetchJobStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Cancel Import
    builder
      .addCase(cancelDataImport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelDataImport.fulfilled, (state, action) => {
        state.loading = false;
        state.dataImports = state.dataImports.filter(
          (di: any) => di.id !== parseInt(action.payload)
        );
      })
      .addCase(cancelDataImport.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to cancel Data Import';
        } else {
          state.error = (action.payload as string) || 'Failed to cancel Data Import';
        }
      });

    // Download Quotation Template
    builder
      .addCase(downloadQuotationTemplate.pending, (state) => {
        state.downloadingTemplate = true;
        state.error = null;
      })
      .addCase(downloadQuotationTemplate.fulfilled, (state) => {
        state.downloadingTemplate = false;
      })
      .addCase(downloadQuotationTemplate.rejected, (state, action) => {
        state.downloadingTemplate = false;
        state.error = action.payload as string;
      });

    // Download E-Cash Template
    builder
      .addCase(downloadECashTemplate.pending, (state) => {
        state.downloadingTemplate = true;
        state.error = null;
      })
      .addCase(downloadECashTemplate.fulfilled, (state) => {
        state.downloadingTemplate = false;
      })
      .addCase(downloadECashTemplate.rejected, (state, action) => {
        state.downloadingTemplate = false;
        state.error = action.payload as string;
      });

    // Download PJP Template
    builder
      .addCase(downloadPJPTemplate.pending, (state) => {
        state.downloadingTemplate = true;
        state.error = null;
      })
      .addCase(downloadPJPTemplate.fulfilled, (state) => {
        state.downloadingTemplate = false;
      })
      .addCase(downloadPJPTemplate.rejected, (state, action) => {
        state.downloadingTemplate = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearSelectedDataImport,
  clearDataImportError,
  setUploadProgress,
  updateJobStatus,
  clearJobStatus,
} = dataImportSlice.actions;
export default dataImportSlice.reducer;