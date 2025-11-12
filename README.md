# Orgolink Frontend

A modern, enterprise-level React frontend for the Orgolink Authentication Service built with Spring Boot.

## 🚀 Features

- **Modern React Architecture**: Built with React 18, TypeScript, and modern hooks
- **Enterprise UI**: Professional Material-UI components with custom theming
- **Role-Based Access Control**: Complete RBAC implementation for projects and users
- **JWT Authentication**: Secure token-based authentication flow
- **Project Management**: Full CRUD operations for projects
- **User Management**: Add/remove users and assign roles
- **Token Management**: Create and manage API access tokens
- **Public Projects**: Browse and discover public projects without authentication
- **Real-time Updates**: Automatic data synchronization with React Query
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Accessibility**: WCAG compliant components and navigation

## 🛠 Technology Stack

- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Material-UI (MUI)** - Enterprise-grade component library
- **React Query** - Server state management and caching
- **React Hook Form** - Performant forms with validation
- **Yup** - Form validation schemas
- **React Router** - Client-side routing
- **Vite** - Fast build tool and dev server
- **Axios** - HTTP client for API communication

## 📦 Installation

1. **Prerequisites**:
   - Node.js 18+ 
   - npm or yarn
   - Spring Boot backend running on `http://localhost:8080`

2. **Install Dependencies**:
   ```bash
   cd orgolink-frontend
   npm install
   ```

3. **Environment Configuration**:
   ```bash
   # Copy environment file
   cp .env .env.local
   
   # Update with your backend URL if different
   VITE_API_BASE_URL=http://localhost:8080
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:3000`

## 🏗 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── common/         # Common/shared components
│   ├── dashboard/      # Dashboard-specific components
│   ├── layout/         # Layout components
│   ├── projects/       # Project management components
│   ├── tokens/         # Token management components
│   └── users/          # User management components
├── pages/              # Page components
├── context/            # React context providers
├── hooks/              # Custom React hooks
├── services/           # API service layer
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── assets/             # Static assets and styles
```

## 🔧 Configuration

### API Configuration

The frontend automatically proxies API requests to your Spring Boot backend. Update the proxy configuration in `vite.config.ts` if your backend runs on a different port:

```typescript
proxy: {
  '/api': {
    target: 'http://localhost:8080', // Your Spring Boot URL
    changeOrigin: true,
    secure: false,
  },
  '/auth': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    secure: false,
  },
  '/public': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    secure: false,
  },
},
```

### Environment Variables

Create a `.env` file in the project root:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8080

# App Configuration
VITE_APP_NAME=Orgolink Authentication Service
VITE_APP_VERSION=1.0.0
VITE_ENVIRONMENT=development
```

## 🎨 Theming

The application uses a custom Material-UI theme optimized for enterprise applications. The theme configuration is in `src/theme.ts` and includes:

- Custom color palette
- Typography system
- Component overrides
- Responsive breakpoints
- Accessibility features

## 🔐 Authentication Flow

1. **Login/Register**: Users authenticate with username/password
2. **JWT Token**: Backend returns JWT token for subsequent requests
3. **Token Storage**: Token is stored in localStorage
4. **API Authorization**: Token is automatically included in API requests
5. **Token Validation**: Backend validates token on each request
6. **Auto-Logout**: Expired tokens trigger automatic logout

## 🏢 Role-Based Access Control

The application implements a three-tier role system:

- **Owner**: Full project control including deletion
- **Admin**: Manage users and tokens, cannot delete project
- **User**: Basic project access and token creation

Role-based UI rendering ensures users only see features they're authorized to use.

## 📊 Data Management

- **React Query**: Automatic caching and synchronization
- **Optimistic Updates**: Immediate UI feedback with background sync
- **Error Handling**: Comprehensive error states and retry logic
- **Loading States**: Skeleton screens and progress indicators
- **Real-time Updates**: Automatic refresh when data changes

## 🚀 Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run type-check
```

## 🔍 Development Tools

- **TypeScript**: Full type safety and IntelliSense
- **ESLint**: Code quality and consistency
- **React Query DevTools**: Debug server state
- **Error Boundaries**: Graceful error handling
- **Hot Reload**: Instant updates during development

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## ♿ Accessibility

- WCAG 2.1 AA compliant
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Reduced motion preferences

## 🧪 Testing

The project is set up for testing with:
- Jest and React Testing Library
- Component testing utilities
- Mock API endpoints
- Accessibility testing

## 🤝 Integration with Spring Boot

The frontend is designed to work seamlessly with the provided Spring Boot backend:

- **API Endpoints**: All endpoints are mapped and integrated
- **Data Models**: TypeScript interfaces match backend DTOs
- **Authentication**: JWT flow matches backend implementation
- **Error Handling**: Backend error responses are handled appropriately

## 📈 Performance

- **Code Splitting**: Route-based lazy loading
- **Tree Shaking**: Unused code elimination
- **Caching**: Aggressive caching with React Query
- **Bundle Optimization**: Vite's optimized build process
- **Image Optimization**: Responsive images and lazy loading

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Issues**:
   - Verify backend is running on correct port
   - Check CORS configuration in Spring Boot
   - Ensure environment variables are correct

2. **Authentication Problems**:
   - Clear browser localStorage
   - Check JWT token format and expiration
   - Verify backend authentication endpoints

3. **Build Issues**:
   - Clear node_modules and reinstall dependencies
   - Check Node.js version compatibility
   - Verify TypeScript configuration

## 📚 API Integration

The frontend integrates with the following Spring Boot endpoints:

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/verify` - Token verification
- `GET /api/projects` - List user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/{key}` - Get project details
- `PUT /api/projects/{key}` - Update project
- `DELETE /api/projects/{key}` - Delete project
- `GET /api/projects/{key}/users` - List project users
- `POST /api/projects/{key}/users` - Add user to project
- `DELETE /api/projects/{key}/users/{username}` - Remove user
- `GET /api/projects/{key}/tokens` - List project tokens
- `POST /api/projects/{key}/tokens` - Create token
- `DELETE /api/projects/{key}/tokens/{id}` - Revoke token
- `GET /public/projects` - List public projects
- `GET /public/projects/{key}` - Get public project
- `GET /public/health` - Health check

## 📄 License

This project is part of the Orgolink Authentication Service and follows the same MIT license.

## 👥 Contributing

1. Follow the existing code style and patterns
2. Add TypeScript types for all new features
3. Include proper error handling
4. Test responsive design
5. Ensure accessibility compliance
6. Update documentation as needed

---

**Built with ❤️ for the Orgolink Authentication Service**