export interface Customer {
  id: number;
  first_name: string | null;
  last_name: string | null;
  birth_date: string | null;
  email: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
  };
  error?: string;
}

export interface ProfileResponse {
  success: boolean;
  data: Customer;
  error?: string;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  birth_date?: string;
  email?: string;
  phone?: string;
  password?: string;
}


export interface RegisterRequest {
  first_name?: string;
  last_name?: string;
  birth_date?: string;
  email: string;
  phone?: string;
  password: string;
}

export interface RegisterResponse {
  success: boolean;
  data?: {
    id: number;
    email: string;
    first_name?: string;
    last_name?: string;
  };
  error?: string;
}