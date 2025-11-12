import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  TextField,
  Switch,
  FormControlLabel,
  Chip,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  Alert,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Edit,
  People,
  Security,
  Public,
  Lock,
  Settings,
  History,
  Share,
  CopyAll,
  CheckCircle,
  AccessTime,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ProjectService, ProjectUserService, ProjectTokenService } from '@/services/api';
import { Project, ProjectUpdateRequest, ProjectUser, ProjectAccessToken } from '@/types';
import { formatDate, formatRelativeTime, getRoleDisplayName, getRoleColor, copyToClipboard, truncateText } from '@/utils';
import { useSnackbar } from 'notistack';

const schema = yup.object({
  name: yup
    .string()
    .required('Project name is required')
    .min(3, 'Project name must be at least 3 characters')
    .max(100, 'Project name must be less than 100 characters'),
  description: yup
    .string()
    .max(500, 'Description must be less than 500 characters'),
  isPublic: yup.boolean(),
});

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`project-tabpanel-${index}`}
      aria-labelledby={`project-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function ProjectDetailsPage() {
  const { projectKey } = useParams<{ projectKey: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const [tabValue, setTabValue] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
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

  const { data: tokens = [], isLoading: tokensLoading } = useQuery({
    queryKey: ['project-tokens', projectKey],
    queryFn: () => ProjectTokenService.getProjectTokens(projectKey!),
    enabled: !!projectKey,
  });

  const updateProjectMutation = useMutation({
    mutationFn: (data: ProjectUpdateRequest) =>
      ProjectService.updateProject(projectKey!, data),
    onSuccess: (updatedProject) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectKey] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setEditDialogOpen(false);
      reset();
      enqueueSnackbar('Project updated successfully!', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to update project',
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

  const revokeTokenMutation = useMutation({
    mutationFn: (tokenId: number) =>
      ProjectTokenService.revokeProjectToken(projectKey!, tokenId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-tokens', projectKey] });
      enqueueSnackbar('Token revoked successfully!', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to revoke token',
        { variant: 'error' }
      );
    },
  });

  const onSubmit = (data: any) => {
    const updateData: ProjectUpdateRequest = {
      name: data.name,
      description: data.description,
      isPublic: data.isPublic,
    };
    updateProjectMutation.mutate(updateData);
  };

  const handleEdit = () => {
    if (project) {
      reset({
        name: project.name,
        description: project.description,
        isPublic: project.isPublic,
      });
      setEditDialogOpen(true);
    }
  };

  const handleCopyToken = async (token: string) => {
    const success = await copyToClipboard(token);
    if (success) {
      setCopiedToken(token);
      enqueueSnackbar('Token copied to clipboard!', { variant: 'success' });
      setTimeout(() => setCopiedToken(null), 2000);
    } else {
      enqueueSnackbar('Failed to copy token', { variant: 'error' });
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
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
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            {project.name}
          </Typography>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <Typography variant="body1" color="text.secondary">
              {project.projectKey}
            </Typography>
            <Chip
              icon={project.isPublic ? <Public /> : <Lock />}
              label={project.isPublic ? 'Public' : 'Private'}
              size="small"
              color={project.isPublic ? 'info' : 'default'}
              variant="outlined"
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Created {formatRelativeTime(project.createdAt)} by {project.createdBy}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Edit />}
          onClick={handleEdit}
        >
          Edit
        </Button>
      </Box>

      {/* Project Description */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Description
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {project.description || 'No description provided'}
          </Typography>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab icon={<People />} label="Users" />
          <Tab icon={<Security />} label="Tokens" />
          <Tab icon={<Settings />} label="Settings" />
          <Tab icon={<History />} label="Activity" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
              <Typography variant="h6" fontWeight="bold">
                Project Members
              </Typography>
              <Button
                variant="outlined"
                onClick={() => navigate(`/projects/${projectKey}/users`)}
              >
                Manage Users
              </Button>
            </Box>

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
            ) : users.length === 0 ? (
              <Box textAlign="center" py={4}>
                <People sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No users in this project
                </Typography>
              </Box>
            ) : (
              <List>
                {users.map((user) => (
                  <ListItem key={user.id}>
                    <ListItemIcon>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {user.username.charAt(0).toUpperCase()}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={user.username}
                      secondary={`Added ${formatRelativeTime(user.created_at)}`}
                    />
                    <Chip
                      label={getRoleDisplayName(user.role)}
                      size="small"
                      color={getRoleColor(user.role)}
                      variant="outlined"
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
              <Typography variant="h6" fontWeight="bold">
                Access Tokens
              </Typography>
              <Button
                variant="outlined"
                onClick={() => navigate('/tokens')}
              >
                Manage Tokens
              </Button>
            </Box>

            {tokensLoading ? (
              <Box>
                {Array.from({ length: 3 }).map((_, index) => (
                  <Box key={index} display="flex" alignItems="center" py={2}>
                    <Skeleton width="100%" height={20} />
                  </Box>
                ))}
              </Box>
            ) : tokens.length === 0 ? (
              <Box textAlign="center" py={4}>
                <Security sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No access tokens created
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Create tokens to provide API access to your project
                </Typography>
              </Box>
            ) : (
              <Box>
                {tokens.map((token) => (
                  <Box
                    key={token.id}
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    p={2}
                    border={1}
                    borderColor="divider"
                    borderRadius={1}
                    mb={2}
                  >
                    <Box flex={1}>
                      <Typography variant="body1" fontWeight="bold">
                        {token.description}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={2} mt={1}>
                        <Chip
                          label={getRoleDisplayName(token.role)}
                          size="small"
                          color={getRoleColor(token.role)}
                          variant="outlined"
                        />
                        <Typography variant="caption" color="text.secondary">
                          Expires {formatRelativeTime(token.expiresAt)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Created by {token.createdBy}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1} mt={1}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontFamily: 'monospace',
                            backgroundColor: 'grey.100',
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                          }}
                        >
                          {truncateText(token.token, 20)}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleCopyToken(token.token)}
                        >
                          {copiedToken === token.token ? (
                            <CheckCircle color="success" fontSize="small" />
                          ) : (
                            <CopyAll fontSize="small" />
                          )}
                        </IconButton>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => revokeTokenMutation.mutate(token.id)}
                      disabled={revokeTokenMutation.isPending}
                    >
                      Revoke
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" mb={3}>
              Project Settings
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Project Name"
                  value={project.name}
                  disabled
                  helperText="Project name cannot be changed after creation"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Project Key"
                  value={project.projectKey}
                  disabled
                  helperText="Project key cannot be changed after creation"
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle1" gutterBottom>
                  Visibility
                </Typography>
                <Alert severity="info">
                  This project is currently{' '}
                  <strong>{project.isPublic ? 'public' : 'private'}</strong>.
                  {project.isPublic
                    ? ' Anyone can discover and access this project.'
                    : ' Only invited members can access this project.'}
                </Alert>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" mb={3}>
              Recent Activity
            </Typography>
            <Box textAlign="center" py={4}>
              <History sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                Activity tracking coming soon
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Edit Project Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Project</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Project Name"
              margin="normal"
              {...register('name')}
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            <TextField
              fullWidth
              label="Description"
              margin="normal"
              multiline
              rows={3}
              {...register('description')}
              error={!!errors.description}
              helperText={errors.description?.message}
            />

            <FormControlLabel
              control={
                <Controller
                  name="isPublic"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      {...field}
                      checked={field.value}
                      color="primary"
                    />
                  )}
                />
              }
              label="Make this project public"
              sx={{ mt: 2 }}
            />

            {project.isPublic && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Changing visibility to private will prevent public access to this project.
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}