import React from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Paper,
} from '@mui/material';
import {
  Home,
  ArrowBack,
  Search,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoBack = () => {
    if (location.state?.from) {
      navigate(location.state.from);
    } else {
      navigate(-1);
    }
  };

  const handleGoHome = () => {
    navigate('/dashboard');
  };

  return (
    <Container maxWidth="md">
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="60vh"
        textAlign="center"
        py={8}
      >
        <Paper
          elevation={0}
          sx={{
            p: 8,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #f5f5f5 0%, #ffffff 100%)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          {/* 404 Error Number */}
          <Typography
            variant="h1"
            sx={{
              fontSize: '6rem',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2,
            }}
          >
            404
          </Typography>

          {/* Error Message */}
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Page Not Found
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}
          >
            Sorry, we couldn't find the page you're looking for. The page might have been moved, deleted, or you might have entered the wrong URL.
          </Typography>

          {/* Action Buttons */}
          <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={<Home />}
              onClick={handleGoHome}
              size="large"
            >
              Go Home
            </Button>
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={handleGoBack}
              size="large"
            >
              Go Back
            </Button>
          </Box>

          {/* Search Suggestion */}
          <Box mt={6}>
            <Typography variant="h6" gutterBottom>
              Popular Pages
            </Typography>
            <Box display="flex" gap={1} justifyContent="center" flexWrap="wrap" mt={2}>
              <Button
                variant="text"
                onClick={() => navigate('/dashboard')}
                sx={{ textTransform: 'none' }}
              >
                Dashboard
              </Button>
              <Typography variant="body2" color="text.secondary">
                •
              </Typography>
              <Button
                variant="text"
                onClick={() => navigate('/projects')}
                sx={{ textTransform: 'none' }}
              >
                Projects
              </Button>
              <Typography variant="body2" color="text.secondary">
                •
              </Typography>
              <Button
                variant="text"
                onClick={() => navigate('/tokens')}
                sx={{ textTransform: 'none' }}
              >
                Tokens
              </Button>
              <Typography variant="body2" color="text.secondary">
                •
              </Typography>
              <Button
                variant="text"
                onClick={() => navigate('/public/projects')}
                sx={{ textTransform: 'none' }}
              >
                Public Projects
              </Button>
            </Box>
          </Box>

          {/* Error Details */}
          <Box mt={6} p={3} bgcolor="grey.50" borderRadius={2}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Requested URL:
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'monospace',
                backgroundColor: 'grey.100',
                padding: 1,
                borderRadius: 1,
                wordBreak: 'break-all',
              }}
            >
              {location.pathname}
            </Typography>
          </Box>

          {/* Help Text */}
          <Box mt={4}>
            <Typography variant="body2" color="text.secondary">
              If you believe this is an error, please contact our support team or check our{' '}
              <Button variant="text" size="small" sx={{ textTransform: 'none' }}>
                documentation
              </Button>
              .
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}