export type UserRole = "customer" | "admin" | "loan_officer";

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  pan_number?: string;
  aadhar_number?: string;
  date_of_birth?: string;
  annual_income?: number;
  employment_type?: string;
  employer_name?: string;
  profile_image?: string;
  created_at?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export type LoanStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "disbursed"
  | "closed";

export interface LoanType {
  id: number;
  name: string;
  code: string;
  interest_rate: number;
  min_amount: number;
  max_amount: number;
  min_tenure_months: number;
  max_tenure_months: number;
  description?: string;
  required_documents?: string[];
  is_active: boolean;
}

export interface Document {
  id: number;
  document_type: string;
  document_name: string;
  file_size?: number;
  mime_type?: string;
  is_verified: boolean;
  uploaded_at?: string;
}

export interface StatusHistory {
  id: number;
  from_status?: string;
  to_status: string;
  remarks?: string;
  created_at?: string;
}

export interface LoanApplication {
  id: number;
  application_number: string;
  loan_type_id: number;
  loan_type?: LoanType;
  amount_requested: number;
  tenure_months: number;
  purpose?: string;
  status: LoanStatus;
  monthly_income?: number;
  existing_emi?: number;
  credit_score?: number;
  collateral_details?: string;
  remarks?: string;
  rejection_reason?: string;
  approved_amount?: number;
  approved_interest_rate?: number;
  approved_tenure_months?: number;
  emi_amount?: number;
  applicant?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
  };
  assigned_officer?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  documents?: Document[];
  status_history?: StatusHistory[];
  submitted_at?: string;
  approved_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface Analytics {
  total_applications: number;
  pending_applications: number;
  approved_applications: number;
  rejected_applications: number;
  disbursed_applications: number;
  total_loan_amount: number;
  approved_loan_amount: number;
  total_customers: number;
  applications_this_month: number;
}
