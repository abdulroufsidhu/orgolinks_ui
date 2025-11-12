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
  Tabs,
  Tab,
  Grid,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  Add,
  Security,
  Visibility,
  VisibilityOff,
  CopyAll,
  CheckCircle,
  Delete,
  Refresh,
  FilterList,
  AccessTime,
  Lock,
  Public,
  FolderOpen,
} from '@mui/icons-material';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ProjectTokenService, ProjectService } from '@/services/api';
import { ProjectAccessToken, CreateProjectTokenRequest, ProjectRole, Project } from '@/types';
import { formatRelativeTime, getRoleDisplayName, getRoleColor, copyToClipboard, truncateText, isDateExpired, getTimeUntilExpiration, formatDate } from '@/utils';
import { useAuth } from '@/context/AuthContext';
import { useSnackbar } from 'notistack';

const schema = yup.object({
  role: yup
    .string()
    .oneOf(['OWNER', 'ADMIN', 'USER'], 'Invalid role')
    .required('Role is required'),
  description: yup
    .string()
    .required('Description is required')
    .min(3, 'Description must be at least 3 characters')
    .max(100, 'Description must be less than 100 characters'),
  expirationDays: yup
    .number()
    .min(1, 'Expiration must be at least 1 day')
    .max(365, 'Expiration cannot exceed 365 days')
    .required('Expiration is required'),
});

interface CreateTokenFormData {
  role: ProjectRole;
  description: string;
  expirationDays: number;
}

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
      id={`tokens-tabpanel-${index}`}
      aria-labelledby={`tokens-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function TokensPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { state } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [showToken, setShowToken] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState(searchParams.get('project') || '');

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateTokenFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      role: 'USER',
      description: '',
      expirationDays: 30,
    },
  });

  const watchedProject = selectedProject;

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: ProjectService.getAllProjects,
  });

  const { data: myTokens = [], isLoading: myTokensLoading } = useQuery({
    queryKey: ['my-tokens'],
    queryFn: ProjectTokenService.getMyTokens,
  });

  const { data: projectTokens = [], isLoading: projectTokensLoading } = useQuery({
    queryKey: ['project-tokens', selectedProject],
    queryFn: () => ProjectTokenService.getProjectTokens(selectedProject),
    enabled: !!selectedProject,
  });

  const createTokenMutation = useMutation({
    mutationFn: (data: CreateProjectTokenRequest) =>
      ProjectTokenService.createProjectToken(watchedProject, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['my-tokens'] });
      queryClient.invalidateQueries({ queryKey: ['project-tokens', watchedProject] });
      setCreateDialogOpen(false);
      reset();
      enqueueSnackbar('Token created successfully!', { variant: 'success' });
      
      // Show the token value
      setShowToken(response.token.token);
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to create token',
        { variant: 'error' }
      );
    },
  });

  const revokeTokenMutation = useMutation({
    mutationFn: (tokenId: number) => {
      if (tabValue === 0) {
        // For my tokens, we need to revoke from the specific project
        const token = myTokens.find(t => t.id === tokenId);
        if (token) {
          return ProjectTokenService.revokeProjectToken(token.id.toString(), tokenId);
        }
      } else {
        return ProjectTokenService.revokeProjectToken(watchedProject, tokenId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tokens'] });
      queryClient.invalidateQueries({ queryKey: ['project-tokens', watchedProject] });
      enqueueSnackbar('Token revoked successfully!', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to revoke token',
        { variant: 'error' }
      );
    },
  });

  const revokeAllTokensMutation = useMutation({
    mutationFn: () => ProjectTokenService.revokeAllMyTokens(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tokens'] });
      enqueueSnackbar('All tokens revoked successfully!', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to revoke all tokens',
        { variant: 'error' }
      );
    },
  });

  const onSubmit = (data: CreateTokenFormData) => {
    const tokenData: CreateProjectTokenRequest = {
      role: data.role,
      description: data.description,
      expirationDays: data.expirationDays,
    };

    createTokenMutation.mutate(tokenData);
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

  const getProjectName = (projectKey: string) => {
    const project = projects.find(p => p.projectKey === projectKey);
    return project?.name || projectKey;
  };

  const TokenCard = ({ token }: { token: ProjectAccessToken }) => {
    const isExpired = isDateExpired(token.expiresAt);
    const timeLeft = getTimeUntilExpiration(token.expiresAt);

    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                {token.description}
              </Typography>
              <Box display="flex" alignItems="center" gap={2} mt={1}>
                <Chip
                  label={getRoleDisplayName(token.role)}
                  size="small"
                  color={getRoleColor(token.role)}
                  variant="outlined"
                />
                <Chip
                  label={isExpired ? 'Expired' : timeLeft}
                  size="small"
                  color={isExpired ? 'error' : 'success'}
                  variant="outlined"
                  icon={isExpired ? <Lock /> : <AccessTime />}
                />
                <Typography variant="caption" color="text.secondary">
                  Created by {token.createdBy}
                </Typography>
              </Box>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <IconButton
                onClick={() => setShowToken(showToken === token.token ? null : token.token)}
                size="small"
              >
                {showToken === token.token ? <VisibilityOff /> : <Visibility />}
              </IconButton>
              <IconButton
                onClick={() => handleCopyToken(token.token)}
                size="small"
                color={copiedToken === token.token ? 'success' : 'default'}
              >
                {copiedToken === token.token ? <CheckCircle /> : <CopyAll />}
              </IconButton>
              <IconButton
                onClick={() => revokeTokenMutation.mutate(token.id)}
                size="small"
                color="error"
                disabled={revokeTokenMutation.isPending}
              >
                <Delete />
              </IconButton>
            </Box>
          </Box>

          {showToken === token.token && (
            <Box
              sx={{
                backgroundColor: 'grey.100',
                p: 2,
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                wordBreak: 'break-all',
                mb: 2,
              }}
            >
              {token.token}
            </Box>
          )}

          <Typography variant="caption" color="text.secondary">
            Expires: {formatDate(token.expiresAt)}
          </Typography>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Access Tokens
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage API access tokens for your projects
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
          disabled={tabValue === 0} // Only allow creating tokens when viewing project-specific tokens
        >
          Create Token
        </Button>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="My Tokens" />
          <Tab label="Project Tokens" />
        </Tabs>
      </Box>

      {/* Project Selector for Project Tokens Tab */}
      {tabValue === 1 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <FormControl fullWidth>
              <InputLabel>Select Project</InputLabel>
              <Select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                label="Select Project"
              >
                {projects.map((project) => (
                  <MenuItem key={project.id} value={project.projectKey}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <FolderOpen fontSize="small" />
                      {project.name}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </CardContent>
        </Card>
      )}

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        <Box>
          {/* Action Bar */}
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
            <Typography variant="h6" fontWeight="bold">
              My Created Tokens ({myTokens.length})
            </Typography>
            {myTokens.length > 0 && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<Delete />}
                onClick={() => revokeAllTokensMutation.mutate()}
                disabled={revokeAllTokensMutation.isPending}
              >
                Revoke All
              </Button>
            )}
          </Box>

          {myTokensLoading ? (
            <Box>
              {Array.from({ length: 3 }).map((_, index) => (
                <Box key={index} p={2} border={1} borderColor="divider" borderRadius={1} mb={2}>
                  <Skeleton width="60%" height={24} />
                  <Skeleton width="40%" height={16} />
                </Box>
              ))}
            </Box>
          ) : myTokens.length === 0 ? (
            <Box textAlign="center" py={8}>
              <Security sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                No tokens created yet
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Create access tokens to provide API access to your projects
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setTabValue(1)}
              >
                Create First Token
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {myTokens.map((token) => (
                <Grid item xs={12} md={6} key={token.id}>
                  <TokenCard token={token} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box>
          {!selectedProject ? (
            <Box textAlign="center" py={8}>
              <FolderOpen sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Select a project
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Choose a project to view and manage its access tokens
              </Typography>
            </Box>
          ) : (
            <>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h6" fontWeight="bold">
                  {getProjectName(selectedProject)} - Tokens ({projectTokens.length})
                </Typography>
              </Box>

              {projectTokensLoading ? (
                <Box>
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Box key={index} p={2} border={1} borderColor="divider" borderRadius={1} mb={2}>
                      <Skeleton width="60%" height={24} />
                      <Skeleton width="40%" height={16} />
                    </Box>
                  ))}
                </Box>
              ) : projectTokens.length === 0 ? (
                <Box textAlign="center" py={8}>
                  <Security sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h5" gutterBottom>
                    No tokens for this project
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                    Create access tokens to provide API access to {getProjectName(selectedProject)}
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => setCreateDialogOpen(true)}
                  >
                    Create Token
                  </Button>
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {projectTokens.map((token) => (
                    <Grid item xs={12} md={6} key={token.id}>
                      <TokenCard token={token} />
                    </Grid>
                  ))}
                </Grid>
              )}
            </>
          )}
        </Box>
      </TabPanel>

      {/* Create Token Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create New Token</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 1 }}>
            <FormControl fullWidth margin="normal" error={!!errors.role}>
              <InputLabel>Role</InputLabel>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select {...field} label="Role" disabled={createTokenMutation.isPending}>
                    <MenuItem value="USER">User</MenuItem>
                    <MenuItem value="ADMIN">Admin</MenuItem>
                    <MenuItem value="OWNER">Owner</MenuItem>
                  </Select>
                )}
              />
              {errors.role && (
                <Typography variant="caption" color="error">
                  {errors.role.message}
                </Typography>
              )}
            </FormControl>

            <TextField
              fullWidth
              label="Description"
              margin="normal"
              {...register('description')}
              error={!!errors.description}
              helperText={errors.description?.message}
              disabled={createTokenMutation.isPending}
              placeholder="e.g., API access for mobile app"
            />

            <FormControl fullWidth margin="normal" error={!!errors.expirationDays}>
              <InputLabel>Expiration</InputLabel>
              <Controller
                name="expirationDays"
                control={control}
                render={({ field }) => (
                  <Select {...field} label="Expiration" disabled={createTokenMutation.isPending}>
                    <MenuItem value={7}>7 days</MenuItem>
                    <MenuItem value={30}>30 days</MenuItem>
                    <MenuItem value={60}>60 days</MenuItem>
                    <MenuItem value={90}>90 days</MenuItem>
                    <MenuItem value={180}>180 days</MenuItem>
                    <MenuItem value={365}>1 year</MenuItem>
                  </Select>
                )}
              />
              {errors.expirationDays && (
                <Typography variant="caption" color="error">
                  {errors.expirationDays.message}
                </Typography>
              )}
            </FormControl>

            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                The token will provide access to <strong>{getProjectName(watchedProject)}</strong> with{' '}
                <strong>{getRoleDisplayName(watch('role') as ProjectRole)}</strong> privileges.
              </Typography>
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            variant="contained"
            disabled={isSubmitting || !selectedProject}
          >
            {isSubmitting ? 'Creating...' : 'Create Token'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}