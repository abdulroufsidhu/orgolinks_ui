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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Chip,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Skeleton,
  Fab,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Public,
  Lock,
  Edit,
  Delete,
  People,
  Security,
  FolderOpen,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ProjectService } from '@/services/api';
import { Project, ProjectCreateRequest } from '@/types';
import { formatRelativeTime, validateProjectName, validateProjectKey, generateProjectKey } from '@/utils';
import { useSnackbar } from 'notistack';

const schema = yup.object({
  name: yup
    .string()
    .required('Project name is required')
    .min(3, 'Project name must be at least 3 characters')
    .max(100, 'Project name must be less than 100 characters'),
  projectKey: yup
    .string()
    .required('Project key is required')
    .min(3, 'Project key must be at least 3 characters')
    .max(50, 'Project key must be less than 50 characters')
    .matches(/^[a-z0-9-_]+$/, 'Project key can only contain lowercase letters, numbers, hyphens, and underscores'),
  description: yup
    .string()
    .max(500, 'Description must be less than 500 characters'),
  isPublic: yup.boolean(),
});

interface ProjectFormData {
  name: string;
  projectKey: string;
  description: string;
  isPublic: boolean;
}

export default function ProjectsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [projectKey, setProjectKey] = useState('');

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      projectKey: '',
      description: '',
      isPublic: false,
    },
  });

  const watchedName = watch('name');

  // Auto-generate project key from name
  React.useEffect(() => {
    if (watchedName && !projectKey) {
      const generatedKey = generateProjectKey(watchedName);
      setValue('projectKey', generatedKey);
    }
  }, [watchedName, setValue, projectKey]);

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: ProjectService.getAllProjects,
  });

  const createProjectMutation = useMutation({
    mutationFn: ProjectService.createProject,
    onSuccess: (newProject) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setCreateDialogOpen(false);
      reset();
      enqueueSnackbar('Project created successfully!', { variant: 'success' });
      navigate(`/projects/${newProject.projectKey}`);
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to create project',
        { variant: 'error' }
      );
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (projectKey: string) => ProjectService.deleteProject(projectKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setDeleteDialogOpen(false);
      setSelectedProject(null);
      enqueueSnackbar('Project deleted successfully!', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(
        error.response?.data?.message || 'Failed to delete project',
        { variant: 'error' }
      );
    },
  });

  const onSubmit = (data: ProjectFormData) => {
    const projectData: ProjectCreateRequest = {
      name: data.name,
      projectKey: data.projectKey,
      description: data.description,
      isPublic: data.isPublic,
    };

    createProjectMutation.mutate(projectData);
  };

  const handleDelete = () => {
    if (selectedProject) {
      deleteProjectMutation.mutate(selectedProject.projectKey);
    }
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, project: Project) => {
    setMenuAnchor(event.currentTarget);
    setSelectedProject(project);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedProject(null);
  };

  const handleEdit = () => {
    handleMenuClose();
    // Navigate to project details page for editing
    navigate(`/projects/${selectedProject?.projectKey}`);
  };

  const handleDeleteClick = () => {
    handleMenuClose();
    setDeleteDialogOpen(true);
  };

  const handleViewUsers = (projectKey: string) => {
    handleMenuClose();
    navigate(`/projects/${projectKey}/users`);
  };

  const handleViewTokens = () => {
    handleMenuClose();
    navigate(`/tokens?project=${selectedProject?.projectKey}`);
  };

  const ProjectCard = ({ project }: { project: Project }) => (
    <Card className="hover-lift" sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <FolderOpen />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold" noWrap>
                {project.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {project.projectKey}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={(e) => handleMenuClick(e, project)}>
            <MoreVert />
          </IconButton>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, height: 40, overflow: 'hidden' }}>
          {project.description || 'No description provided'}
        </Typography>

        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" gap={1}>
            <Chip
              icon={project.isPublic ? <Public /> : <Lock />}
              label={project.isPublic ? 'Public' : 'Private'}
              size="small"
              color={project.isPublic ? 'info' : 'default'}
              variant="outlined"
            />
          </Box>
          <Typography variant="caption" color="text.secondary">
            {formatRelativeTime(project.createdAt)}
          </Typography>
        </Box>

        <Box mt={2} display="flex" gap={1}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Visibility />}
            onClick={() => navigate(`/projects/${project.projectKey}`)}
            fullWidth
          >
            View
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<People />}
            onClick={() => handleViewUsers(project.projectKey)}
            fullWidth
          >
            Users
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const ProjectSkeleton = () => (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box>
              <Skeleton width={150} height={24} />
              <Skeleton width={100} height={16} />
            </Box>
          </Box>
        </Box>
        <Skeleton width="100%" height={40} />
        <Box mt={2} display="flex" justifyContent="space-between">
          <Box display="flex" gap={1}>
            <Skeleton width={60} height={24} />
          </Box>
          <Skeleton width={80} height={16} />
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Projects
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your projects and their access control
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
          size="large"
        >
          New Project
        </Button>
      </Box>

      {/* Projects Grid */}
      {isLoading ? (
        <Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <ProjectSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : projects.length === 0 ? (
        <Box textAlign="center" py={8}>
          <FolderOpen sx={{ fontSize: 64, color: 'text.secondary', mb: 3 }} />
          <Typography variant="h5" gutterBottom>
            No projects yet
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Create your first project to get started with authentication management
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setCreateDialogOpen(true)}
            size="large"
          >
            Create Project
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <ProjectCard project={project} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Floating Action Button for Mobile */}
      <Fab
        color="primary"
        aria-label="add project"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          display: { xs: 'flex', md: 'none' },
        }}
        onClick={() => setCreateDialogOpen(true)}
      >
        <Add />
      </Fab>

      {/* Create Project Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create New Project</DialogTitle>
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
              label="Project Key"
              margin="normal"
              {...register('projectKey')}
              error={!!errors.projectKey}
              helperText={errors.projectKey?.message}
              onChange={(e) => setProjectKey(e.target.value)}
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

            {watch('isPublic') && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Public projects can be discovered by anyone and don't require authentication for basic access.
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Project'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Delete Project</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{selectedProject?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            variant="contained"
            color="error"
            disabled={deleteProjectMutation.isPending}
          >
            {deleteProjectMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Project Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit Project</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => !!!selectedProject ? null : handleViewUsers(selectedProject!.projectKey)}>
          <ListItemIcon>
            <People fontSize="small" />
          </ListItemIcon>
          <ListItemText>Manage Users</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleViewTokens}>
          <ListItemIcon>
            <Security fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Tokens</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <ListItemIcon>
            <Delete fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete Project</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
}