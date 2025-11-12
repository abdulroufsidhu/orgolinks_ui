import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Chip,
  Avatar,
  InputAdornment,
  Skeleton,
  Alert,
  Paper,
  Divider,
  IconButton,
} from '@mui/material';
import {
  Search,
  Public,
  Lock,
  FolderOpen,
  Visibility,
  People,
  AccessTime,
  FilterList,
  Sort,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { ProjectService } from '@/services/api';
import { Project } from '@/types';
import { formatRelativeTime } from '@/utils';
import { useNavigate } from 'react-router-dom';

export default function PublicProjectsPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'created' | 'updated'>('created');

  const { data: projects = [], isLoading, error } = useQuery({
    queryKey: ['public-projects'],
    queryFn: ProjectService.getPublicProjects,
  });

  // Filter and sort projects
  const filteredProjects = React.useMemo(() => {
    let filtered = projects.filter(project =>
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.projectKey.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort projects
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'updated':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [projects, searchQuery, sortBy]);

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
          <Chip
            icon={<Public />}
            label="Public"
            size="small"
            color="info"
            variant="outlined"
          />
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 3, minHeight: 40, overflow: 'hidden' }}
        >
          {project.description || 'No description provided'}
        </Typography>

        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" gap={1}>
            <Chip
              label="Project"
              size="small"
              variant="outlined"
            />
          </Box>
          <Typography variant="caption" color="text.secondary">
            Created {formatRelativeTime(project.createdAt)}
          </Typography>
        </Box>

        <Box display="flex" gap={1}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Visibility />}
            onClick={() => navigate(`/public/projects/${project.projectKey}`)}
            fullWidth
          >
            View Details
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const ProjectSkeleton = () => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box>
              <Skeleton width={150} height={24} />
              <Skeleton width={100} height={16} />
            </Box>
          </Box>
          <Skeleton width={60} height={24} />
        </Box>
        <Skeleton width="100%" height={40} />
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" gap={1}>
            <Skeleton width={60} height={24} />
          </Box>
          <Skeleton width={80} height={16} />
        </Box>
        <Skeleton width="100%" height={32} />
      </CardContent>
    </Card>
  );

  if (error) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h5" gutterBottom color="error">
          Failed to load public projects
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Please try again later.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Public Projects
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Discover and explore publicly available projects
        </Typography>
      </Box>

      {/* Search and Filter Bar */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              select
              label="Sort by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'created' | 'updated')}
              SelectProps={{ native: true }}
            >
              <option value="created">Recently Created</option>
              <option value="updated">Recently Updated</option>
              <option value="name">Name (A-Z)</option>
            </TextField>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box textAlign="right">
              <Typography variant="body2" color="text.secondary">
                {filteredProjects.length} of {projects.length} projects
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Projects Grid */}
      {isLoading ? (
        <Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <ProjectSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : filteredProjects.length === 0 ? (
        <Box textAlign="center" py={8}>
          {searchQuery ? (
            <>
              <Search sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                No projects found
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                No projects match your search criteria "{searchQuery}"
              </Typography>
              <Button
                variant="outlined"
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </Button>
            </>
          ) : (
            <>
              <FolderOpen sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                No public projects
              </Typography>
              <Typography variant="body1" color="text.secondary">
                There are currently no public projects available.
              </Typography>
            </>
          )}
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredProjects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <ProjectCard project={project} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Info Section */}
      {projects.length > 0 && (
        <Paper sx={{ p: 3, mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            About Public Projects
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Public projects are visible to everyone and don't require authentication for basic access.
            You can view project details and information without creating an account.
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box display="flex" alignItems="center" gap={4} flexWrap="wrap">
            <Box display="flex" alignItems="center" gap={1}>
              <Public color="info" />
              <Typography variant="body2">Publicly accessible</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Visibility color="success" />
              <Typography variant="body2">No login required</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <FolderOpen color="primary" />
              <Typography variant="body2">Project details available</Typography>
            </Box>
          </Box>
        </Paper>
      )}
    </Box>
  );
}