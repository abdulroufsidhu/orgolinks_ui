import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  User,
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest,
  Project,
  ProjectCreateRequest,
  ProjectUpdateRequest,
  ProjectUser,
  AddUserToProjectRequest,
  ProjectAccessToken,
  CreateProjectTokenRequest,
  CreateProjectTokenResponse,
  TokenValidationRequest,
  TokenValidationResponse,
  ApiResponse,
  ApiError,
} from '@/types';

// Create axios instance with default configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token :string|null = localStorage.getItem('authToken');
    console.log(token);
    if ( typeof( token) === 'string' && token ) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export class AuthService {
  static async register(userData: UserRegistrationRequest): Promise<User> {
    const response = await apiClient.post<ApiResponse<User>>('/api/auth/register', userData);
    return response.data.data;
  }

  static async login(credentials: UserLoginRequest): Promise<UserLoginResponse> {
    const response = await apiClient.post<ApiResponse<string>>('/api/auth/login', credentials);
    return {token: response.data.data, type: 'Bearer' , expiresIn: 84000};
  }

  static async logout(): Promise<void> {
    await apiClient.post('/api/auth/logout');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }

  static async verifyToken(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>('/api/auth/verify');
    return response.data.data;
  }
}

export class ProjectService {
  static async getAllProjects(): Promise<Project[]> {
    const response = await apiClient.get<ApiResponse<Project[]>>('/api/projects');
    return response.data.data;
  }

  static async getProject(projectKey: string): Promise<Project> {
    const response = await apiClient.get<ApiResponse<Project>>(`/api/projects/${projectKey}`);
    return response.data.data;
  }

  static async createProject(projectData: ProjectCreateRequest): Promise<Project> {
    const response = await apiClient.post<ApiResponse<Project>>('/api/projects', projectData);
    return response.data.data;
  }

  static async updateProject(projectKey: string, projectData: ProjectUpdateRequest): Promise<Project> {
    const response = await apiClient.put<ApiResponse<Project>>(`/api/projects/${projectKey}`, projectData);
    return response.data.data;
  }

  static async deleteProject(projectKey: string): Promise<void> {
    await apiClient.delete(`/api/projects/${projectKey}`);
  }

  static async getPublicProjects(): Promise<Project[]> {
    const response = await apiClient.get<ApiResponse<Project[]>>('/public/projects');
    return response.data.data;
  }

  static async getPublicProject(projectKey: string): Promise<Project> {
    const response = await apiClient.get<ApiResponse<Project>>(`/public/projects/${projectKey}`);
    return response.data.data;
  }
}

export class ProjectUserService {
  static async getProjectUsers(projectKey: string): Promise<ProjectUser[]> {
    const response = await apiClient.get<ApiResponse<ProjectUser[]>>(`/api/projects/${projectKey}/users`);
    return response.data.data;
  }

  static async addUserToProject(projectKey: string, userData: AddUserToProjectRequest): Promise<ProjectUser> {
    const response = await apiClient.post<ApiResponse<ProjectUser>>(`/api/projects/${projectKey}/users`, userData);
    return response.data.data;
  }

  static async removeUserFromProject(projectKey: string, username: string): Promise<void> {
    await apiClient.delete(`/api/projects/${projectKey}/users/${username}`);
  }
}

export class ProjectTokenService {
  static async getProjectTokens(projectKey: string): Promise<ProjectAccessToken[]> {
    const response = await apiClient.get<ApiResponse<ProjectAccessToken[]>>(`/api/projects/${projectKey}/tokens`);
    return response.data.data;
  }

  static async getMyTokens(): Promise<ProjectAccessToken[]> {
    const response = await apiClient.get<ApiResponse<ProjectAccessToken[]>>('/api/projects/tokens/my');
    return response.data.data;
  }

  static async createProjectToken(projectKey: string, tokenData: CreateProjectTokenRequest): Promise<CreateProjectTokenResponse> {
    const response = await apiClient.post<ApiResponse<CreateProjectTokenResponse>>(
      `/api/projects/${projectKey}/tokens`,
      tokenData
    );
    return response.data.data;
  }

  static async revokeProjectToken(projectKey: string, tokenId: number): Promise<void> {
    await apiClient.delete(`/api/projects/${projectKey}/tokens/${tokenId}`);
  }

  static async revokeAllMyTokens(): Promise<void> {
    await apiClient.delete('/api/projects/tokens/my');
  }

  static async validateToken(validationData: TokenValidationRequest): Promise<TokenValidationResponse> {
    const response = await apiClient.post<ApiResponse<TokenValidationResponse>>(
      '/public/projects/validate-token',
      validationData
    );
    return response.data.data;
  }
}

export class PublicService {
  static async getHealthStatus(): Promise<any> {
    const response = await apiClient.get('/public/health');
    return response.data;
  }
}

export default apiClient;