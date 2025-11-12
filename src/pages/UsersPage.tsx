import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Alert,
  Skeleton,
} from '@mui/material';
import {
  Add,
  PersonAdd,
  PersonRemove,
  Edit,
  AdminPanelSettings,
  Person,
  Security,
  Close,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ProjectUserService, ProjectService } from '@/services/api';
import { ProjectUser, AddUserToProjectRequest, ProjectRole, Project } from '@/types';
import { formatRelativeTime, getRoleDisplayName, getRoleColor, hasRequiredRole } from '@/utils';
import { useAuth } from '@/context/AuthContext';
import { useSnackbar } from 'notistack';

const schema = yup.object({
  username: yup
    .string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must be less than 50 characters'),
  role: yup
    .string()
    .oneOf(['OWNER', 'ADMIN', 'USER'], 'Invalid role')
    .required('Role is required'),
});

interface AddUserFormData {
  username: string;
  role: ProjectRole;
}

export default function UsersPage() {
  const { projectKey } = useParams<{ projectKey: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { state } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [addUserDialogOpen, setAddUserDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddUserFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      username: '',
      role: 'USER',
    },
  });

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectKey],
    queryFn: () => ProjectService.getProject(projectKey!),
    enabled: !!projectKey,
  });

  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ['project-users', projectKey],
    queryFn: () => ProjectUserService.getProjectUsers(projectKey!),
    enabled: !!projectKey,
  });

  // Get current user's role in this project
  const currentUserRole = users.find(user => user.username === state.user?.username)?.role;

  const addUserMutation = useMutation({
    mutationFn: (data: AddUserToProjectRequest) =>
      ProjectUserService.addUserToProject(projectKey!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-users', projectKey] });
      setAddUserDialogOpen(false);
      reset();
      enqueueSnackbar('User added successfully!', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to add user',
        { variant: 'error' }
      );
    },
  });

  const removeUserMutation = useMutation({
    mutationFn: (username: string) =>
      ProjectUserService.removeUserFromProject(projectKey!, username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-users', projectKey] });
      enqueueSnackbar('User removed successfully!', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to remove user',
        { variant: 'error' }
      );
    },
  });

  const onSubmit = (data: AddUserFormData) => {
    addUserMutation.mutate({
      username: data.username,
      role: data.role,
    });
  };

  const handleRemoveUser = (username: string) => {
    if (username === state.user?.username) {
      enqueueSnackbar('You cannot remove yourself from the project', { variant: 'warning' });
      return;
    }
    removeUserMutation.mutate(username);
  };

  const canManageUsers = currentUserRole === 'OWNER' || currentUserRole === 'ADMIN';
  const canManageAdmins = currentUserRole === 'OWNER';

  // Filter users based on search query
  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleIcon = (role: ProjectRole) => {
    switch (role) {
      case 'OWNER':
        return <AdminPanelSettings />;
      case 'ADMIN':
        return <Security />;
      default:
        return <Person />;
    }
  };

  if (projectLoading) {
    return (
      <Box>
        <Skeleton width="60%" height={40} />
        <Skeleton width="40%" height={24} sx={{ mt: 1, mb: 3 }} />
        <Skeleton width="100%" height={200} />
      </Box>
    );
  }

  if (!project) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h5" gutterBottom>
          Project not found
        </Typography>
        <Button variant="contained" onClick={() => navigate('/projects')}>
          Back to Projects
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            {project.name} - Users
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage project members and their roles
          </Typography>
        </Box>
        {canManageUsers && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddUserDialogOpen(true)}
          >
            Add User
          </Button>
        )}
      </Box>

      {/* Search */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            label="Search users"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            variant="outlined"
            size="small"
          />
        </CardContent>
      </Card>

      {/* Current user role info */}
      {currentUserRole && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Your role in this project: <strong>{getRoleDisplayName(currentUserRole)}</strong>
          {!canManageUsers && ' (You can only view user information)'}
        </Alert>
      )}

      {/* Users List */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" mb={3}>
            Project Members ({filteredUsers.length})
          </Typography>

          {usersLoading ? (
            <Box>
              {Array.from({ length: 3 }).map((_, index) => (
                <Box key={index} display="flex" alignItems="center" py={2}>
                  <Skeleton variant="circular" width={40} height={40} />
                  <Box ml={2} flex={1}>
                    <Skeleton width={150} height={20} />
                    <Skeleton width={100} height={16} />
                  </Box>
                  <Skeleton width={60} height={24} />
                </Box>
              ))}
            </Box>
          ) : filteredUsers.length === 0 ? (
            <Box textAlign="center" py={4}>
              <Person sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {searchQuery ? 'No users found matching your search' : 'No users in this project'}
              </Typography>
              {!searchQuery && canManageUsers && (
                <Button
                  variant="contained"
                  startIcon={<PersonAdd />}
                  onClick={() => setAddUserDialogOpen(true)}
                  sx={{ mt: 2 }}
                >
                  Add First User
                </Button>
              )}
            </Box>
          ) : (
            <List>
              {filteredUsers.map((user) => {
                return (
                  <ListItem key={user.id}>
                    <ListItemIcon>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {getRoleIcon(user.role)}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="body1" fontWeight="bold">
                            {user.username}
                          </Typography>
                          {user.username === state.user?.username && (
                            <Chip label="You" size="small" variant="outlined" />
                          )}
                        </Box>
                      }
                      secondary={`Added ${formatRelativeTime(user.createdAt)}`}
                    />
                    <ListItemSecondaryAction>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip
                          label={getRoleDisplayName(user.role)}
                          size="small"
                          color={getRoleColor(user.role)}
                          variant="outlined"
                        />
                        {canManageUsers && user.username !== state.user?.username && (
                          <IconButton
                            edge="end"
                            color="error"
                            onClick={() => handleRemoveUser(user.username)}
                            disabled={removeUserMutation.isPending}
                          >
                            <PersonRemove />
                          </IconButton>
                        )}
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                );
              })}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog
        open={addUserDialogOpen}
        onClose={() => setAddUserDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Typography variant="h6">Add User to Project</Typography>
            <IconButton onClick={() => setAddUserDialogOpen(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Username"
              margin="normal"
              {...register('username')}
              error={!!errors.username}
              helperText={errors.username?.message}
              disabled={addUserMutation.isPending}
            />

            <FormControl fullWidth margin="normal" error={!!errors.role}>
              <InputLabel>Role</InputLabel>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select {...field} label="Role" disabled={addUserMutation.isPending}>
                    <MenuItem value="USER">User</MenuItem>
                    {canManageAdmins && <MenuItem value="ADMIN">Admin</MenuItem>}
                    {canManageAdmins && <MenuItem value="OWNER">Owner</MenuItem>}
                  </Select>
                )}
              />
              {errors.role && (
                <Typography variant="caption" color="error">
                  {errors.role.message}
                </Typography>
              )}
            </FormControl>

            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>User:</strong> Can access project resources and create tokens
              </Typography>
              <Typography variant="body2">
                <strong>Admin:</strong> Can manage users and tokens, but cannot delete project
              </Typography>
              <Typography variant="body2">
                <strong>Owner:</strong> Full control over project including deletion
              </Typography>
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddUserDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Adding...' : 'Add User'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}