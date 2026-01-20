export interface Channel {
  name: string;
  code: string;
  sub_channel: string; // 'channel' atau 'segment'
  parent_division?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ChannelResponse {
  data: Channel[];
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  };
}

export interface FetchChannelsParams {
  limit?: number;
  page?: number;
  name?: string;
  sub_channel?: string;
  parent_division?: string;
}