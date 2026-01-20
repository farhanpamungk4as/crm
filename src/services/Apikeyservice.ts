import { api } from '../lib/axios';

export interface GenerateApiKeyResponse {
  code: number;
  status: string;
  message: string;
  data: {
    api_key: string;
    api_secret: string;
    token: string;
  };
}

export const generateApiKey = async (): Promise<GenerateApiKeyResponse> => {
  const response = await api.post('/api/v1/auth/generate-api-key');
  return response.data;
};