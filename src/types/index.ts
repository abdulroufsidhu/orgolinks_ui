// User related types
export interface User {
  id: number;
  username: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserRegistrationRequest {
  username: string;
  password: string;
}

export interface UserLoginRequest {
  username: string;
  password: string;
}

export interface UserLoginResponse {
  token: string;
  type: string;
  expiresIn: number;
}

// Project related types
export interface Project {
  id: number;
  name: string;
  description: string;
  projectKey: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface ProjectCreateRequest {
  name: string;
  description: string;
  projectKey: string;
  isPublic: boolean;
}

export interface ProjectUpdateRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

// Project User related types
export interface ProjectUser {
  id: number;
  username: string;
  role: ProjectRole;
  createdAt: string;
}

export type ProjectRole = 'OWNER' | 'ADMIN' | 'USER';

export interface AddUserToProjectRequest {
  username: string;
  role: ProjectRole;
}

export interface AddUserToProjectResponse {
  message: string;
  projectUser: ProjectUser;
}

// Project Token related types
export interface ProjectAccessToken {
  id: number;
  role: ProjectRole;
  description: string;
  token: string;
  expiresAt: string;
  createdAt: string;
  createdBy: string;
}

export interface CreateProjectTokenRequest {
  role: ProjectRole;
  description: string;
  expirationDays: number;
}

export interface CreateProjectTokenResponse {
  message: string;
  token: ProjectAccessToken;
}

export interface TokenValidationRequest {
  token: string;
}

export interface TokenValidationResponse {
  valid: boolean;
  projectKey?: string;
  role?: ProjectRole;
  expiresAt?: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  timestamp: string;
  path: string;
  status: number;
  error: string;
}

// UI State types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ThemeMode {
  mode: 'light' | 'dark';
}

export interface NotificationState {
  message: string;
  severity: 'success' | 'error' | 'warning' | 'info';
  open: boolean;
}

// Form types
export interface FormErrors {
  [key: string]: string | undefined;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Dashboard types
export interface DashboardStats {
  totalProjects: number;
  totalUsers: number;
  activeTokens: number;
  publicProjects: number;
}

export interface ProjectMember {
  username: string;
  role: ProjectRole;
  addedAt: string;
  projects: number;
}

export interface RecentActivity {
  id: string;
  type: 'project_created' | 'user_added' | 'token_generated' | 'project_updated';
  description: string;
  timestamp: string;
  user: string;
  project?: string;
}