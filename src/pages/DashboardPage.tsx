import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Avatar,
  Divider,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  FolderOpen,
  People,
  Token,
  Public,
  Add,
  ArrowForward,
  AccessTime,
  Security,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { ProjectService, ProjectTokenService } from '@/services/api';
import { Project, ProjectAccessToken } from '@/types';
import { formatRelativeTime, getRoleDisplayName, getRoleColor } from '@/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#1976d2', '#42a5f5', '#9c27b0', '#e91e63', '#ff9800'];

// Mock data for dashboard statistics
const mockStats = {
  totalProjects: 12,
  totalUsers: 45,
  activeTokens: 8,
  publicProjects: 3,
};

// Mock data for charts
const projectActivityData = [
  { name: 'Mon', projects: 2 },
  { name: 'Tue', projects: 5 },
  { name: 'Wed', projects: 3 },
  { name: 'Thu', projects: 7 },
  { name: 'Fri', projects: 4 },
  { name: 'Sat', projects: 1 },
  { name: 'Sun', projects: 2 },
];

const roleDistributionData = [
  { name: 'Owner', value: 3, color: '#1976d2' },
  { name: 'Admin', value: 6, color: '#42a5f5' },
  { name: 'User', value: 9, color: '#9c27b0' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { state } = useAuth();

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: ProjectService.getAllProjects,
  });

  const { data: tokens = [], isLoading: tokensLoading } = useQuery({
    queryKey: ['my-tokens'],
    queryFn: ProjectTokenService.getMyTokens,
  });

  const statsCards = [
    {
      title: 'Total Projects',
      value: mockStats.totalProjects,
      icon: <FolderOpen />,
      color: 'primary',
      change: '+2 this month',
    },
    {
      title: 'Total Users',
      value: mockStats.totalUsers,
      icon: <People />,
      color: 'secondary',
      change: '+12% from last month',
    },
    {
      title: 'Active Tokens',
      value: mockStats.activeTokens,
      icon: <Token />,
      color: 'success',
      change: '2 expiring soon',
    },
    {
      title: 'Public Projects',
      value: mockStats.publicProjects,
      icon: <Public />,
      color: 'info',
      change: '50% of total',
    },
  ];

  return (
    <Box>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Welcome back, {state.user?.username}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's an overview of your authentication service
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={4}>
        {statsCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card className="hover-lift" sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" gutterBottom variant="body2">
                      {stat.title}
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {stat.change}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: `${stat.color}.main`,
                      width: 56,
                      height: 56,
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Project Activity Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h6" fontWeight="bold">
                  Project Activity
                </Typography>
                <Button
                  size="small"
                  endIcon={<TrendingUp />}
                  onClick={() => navigate('/projects')}
                >
                  View All
                </Button>
              </Box>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projectActivityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="projects" fill="#1976d2" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Role Distribution */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={3}>
                Role Distribution
              </Typography>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roleDistributionData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {roleDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Projects */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h6" fontWeight="bold">
                  Recent Projects
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/projects')}
                >
                  View All
                </Button>
              </Box>

              {projectsLoading ? (
                <LinearProgress />
              ) : projects.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <FolderOpen sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    No projects yet
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => navigate('/projects')}
                  >
                    Create Your First Project
                  </Button>
                </Box>
              ) : (
                <List disablePadding>
                  {projects.slice(0, 5).map((project, index) => (
                    <React.Fragment key={project.id}>
                      <ListItem
                        sx={{ px: 0, cursor: 'pointer' }}
                        onClick={() => navigate(`/projects/${project.projectKey}`)}
                      >
                        <ListItemIcon>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <FolderOpen />
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={project.name}
                          secondary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="caption" color="text.secondary">
                                {formatRelativeTime(project.createdAt)}
                              </Typography>
                              {project.isPublic && (
                                <Chip
                                  label="Public"
                                  size="small"
                                  color="info"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                          }
                        />
                        <IconButton size="small">
                          <ArrowForward />
                        </IconButton>
                      </ListItem>
                      {index < Math.min(4, projects.length - 1) && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Active Tokens */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h6" fontWeight="bold">
                  Active Tokens
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/tokens')}
                >
                  Manage
                </Button>
              </Box>

              {tokensLoading ? (
                <LinearProgress />
              ) : tokens.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Token sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    No active tokens
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Create access tokens for your projects
                  </Typography>
                </Box>
              ) : (
                <List disablePadding>
                  {tokens.slice(0, 5).map((token, index) => (
                    <React.Fragment key={token.id}>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon>
                          <Avatar sx={{ bgcolor: 'success.main' }}>
                            <Security />
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={token.description}
                          secondary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Chip
                                label={getRoleDisplayName(token.role)}
                                size="small"
                                color={getRoleColor(token.role)}
                                variant="outlined"
                              />
                              <Typography variant="caption" color="text.secondary">
                                {formatRelativeTime(token.createdAt)}
                              </Typography>
                            </Box>
                          }
                        />
                        <Box textAlign="right">
                          <Typography variant="body2" color="text.secondary">
                            Expires
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatRelativeTime(token.expiresAt)}
                          </Typography>
                        </Box>
                      </ListItem>
                      {index < Math.min(4, tokens.length - 1) && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}