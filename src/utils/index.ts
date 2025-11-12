import { ProjectRole, User } from '@/types';

// Role hierarchy and permissions
export const ROLE_HIERARCHY: Record<ProjectRole, number> = {
  OWNER: 3,
  ADMIN: 2,
  USER: 1,
};

// Check if user has required role or higher
export function hasRequiredRole(userRole: ProjectRole, requiredRole: ProjectRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

// Get role display name
export function getRoleDisplayName(role: ProjectRole): string {
  const roleNames: Record<ProjectRole, string> = {
    OWNER: 'Owner',
    ADMIN: 'Admin',
    USER: 'User',
  };
  return roleNames[role];
}

// Get role color for UI
export function getRoleColor(role: ProjectRole): 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' {
  const roleColors: Record<ProjectRole, 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'> = {
    OWNER: 'error',
    ADMIN: 'warning',
    USER: 'info',
  };
  return roleColors[role];
}

// Format date for display
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Format relative time
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds: number = Math.floor((now.getTime() - date.getTime()) / 1000);
  let returnable = 'just now'
  if (diffInSeconds < 60) {
    returnable = 'just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    returnable = `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    returnable = `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    returnable = `${days} day${days > 1 ? 's' : ''} ago`;
  }
  return returnable;
}

// Validate username
export function validateUsername(username: string): { isValid: boolean; error?: string } {
  if (!username || username.trim().length === 0) {
    return { isValid: false, error: 'Username is required' };
  }

  if (username.length < 3) {
    return { isValid: false, error: 'Username must be at least 3 characters long' };
  }

  if (username.length > 50) {
    return { isValid: false, error: 'Username must be less than 50 characters' };
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { isValid: false, error: 'Username can only contain letters, numbers, and underscores' };
  }

  return { isValid: true };
}

// Validate password
export function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (!password || password.length === 0) {
    return { isValid: false, error: 'Password is required' };
  }

  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters long' };
  }

  if (password.length > 128) {
    return { isValid: false, error: 'Password must be less than 128 characters' };
  }

  // Check for at least one uppercase letter, one lowercase letter, and one number
  if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    return {
      isValid: false,
      error: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
    };
  }

  return { isValid: true };
}

// Validate project key
export function validateProjectKey(projectKey: string): { isValid: boolean; error?: string } {
  if (!projectKey || projectKey.trim().length === 0) {
    return { isValid: false, error: 'Project key is required' };
  }

  if (projectKey.length < 3) {
    return { isValid: false, error: 'Project key must be at least 3 characters long' };
  }

  if (projectKey.length > 50) {
    return { isValid: false, error: 'Project key must be less than 50 characters' };
  }

  if (!/^[a-z0-9-_]+$/.test(projectKey)) {
    return { isValid: false, error: 'Project key can only contain lowercase letters, numbers, hyphens, and underscores' };
  }

  return { isValid: true };
}

// Validate project name
export function validateProjectName(name: string): { isValid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: 'Project name is required' };
  }

  if (name.length < 3) {
    return { isValid: false, error: 'Project name must be at least 3 characters long' };
  }

  if (name.length > 100) {
    return { isValid: false, error: 'Project name must be less than 100 characters' };
  }

  return { isValid: true };
}

// Generate random project key
export function generateProjectKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .substring(0, 50); // Limit length
}

// Truncate text for display
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + '...';
}

// Copy text to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'absolute';
      textArea.style.left = '-999999px';
      document.body.prepend(textArea);
      textArea.select();
      const success = document.execCommand('copy');
      textArea.remove();
      return success;
    }
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

// Format token for display (show partial token)
export function formatTokenForDisplay(token: string, visibleChars: number = 8): string {
  if (token.length <= visibleChars * 2) {
    return token;
  }
  const start = token.substring(0, visibleChars);
  const end = token.substring(token.length - visibleChars);
  return `${start}...${end}`;
}

// Check if date is expired
export function isDateExpired(dateString: string): boolean {
  const expirationDate = new Date(dateString);
  const now = new Date();
  return now > expirationDate;
}

// Get time until expiration
export function getTimeUntilExpiration(dateString: string): string {
  const expirationDate = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((expirationDate.getTime() - now.getTime()) / 1000);

  if (diffInSeconds <= 0) {
    return 'Expired';
  }

  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} left`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} left`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} left`;
  }
}

// Get initials from username
export function getInitials(username: string): string {
  return username
    .split('_')
    .map(word => word.charAt(0))
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

// Deep clone object
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }

  if (typeof obj === 'object') {
    const clonedObj = {} as { [key: string]: any };
    Object.keys(obj).forEach(key => {
      clonedObj[key] = deepClone((obj as any)[key]);
    });
    return clonedObj as T;
  }

  return obj;
}