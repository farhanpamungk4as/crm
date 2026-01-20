// types/comment.ts

export interface Comment {
  id: number;
  comment_type: string;
  comment_email: string;
  entity_type: string;
  entity_ref: string;
  content: string;
  created_at: string;
  created_by: string;
  updated_at?: string;
}

export interface CommentPagination {
  total: number;
  limit?: number;
  page?: number;
  total_pages?: number;
}

export interface FetchCommentParams {

  entity_type?: string;
  entity_ref?: string;

}

export interface CommentResponse {
  code: number;
  data: Comment[];
  message: string;
  pagination: CommentPagination;
  status: string;
}

export interface CommentDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Comment;
}

export interface CommentState {
  comments: Comment[];
  pagination: CommentPagination | null;
  selectedComment: Comment | null;
  loading: boolean;
  error: string | null;
}

export interface CommentRequest {
  comment_type: string;
  comment_email: string;
  entity_type: string;
  entity_ref: string;
  content: string;
}

export type CommentType = 'note' | 'comment' | 'info' | 'warning';
export type EntityType = 
  | 'Quotation' 
  | 'Sales Order' 
  | 'Customer' 
  | 'Invoice' 
  | 'PJP Call'
  | 'E-Cash'
  | 'Item';