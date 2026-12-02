
import { useState, type FormEvent } from 'react';
import  { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';

import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      navigate('/', { replace: true });
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err
      ) {
        const response = (
          err as {
            response?: {
              data?: { message?: string };
            };
          }
        ).response;

        setError(
          response?.data?.message || 'Invalid email or password.',
        );
      } else {
        setError('Unable to connect to the server. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        bgcolor: '#F5F7FB',
      }}
    >
      {/* Branding Panel */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '48%',
          bgcolor: '#111C35',
          color: '#FFFFFF',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: '#2563EB',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Inventory2RoundedIcon />
          </Box>

          <Typography sx={{ fontSize: 25, fontWeight: 800 }}>
            AssetHub
          </Typography>
        </Box>

        <Box sx={{ maxWidth: 460 }}>
          <Typography
            sx={{
              fontSize: 42,
              fontWeight: 800,
              lineHeight: 1.2,
              mb: 2,
            }}
          >
            Manage your assets.
            <br />
            Simplify your work.
          </Typography>

          <Typography sx={{ color: '#AAB6CA', fontSize: 16, lineHeight: 1.8 }}>
            A smarter way to manage company assets, employees,
            assignments and maintenance in one place.
          </Typography>

          <Box
            sx={{
              mt: 5,
              p: 3,
              border: '1px solid #293650',
              borderRadius: 3,
              bgcolor: '#172541',
            }}
          >
            <Typography sx={{ fontSize: 14, color: '#CBD5E1' }}>
              IT Asset Management System
            </Typography>
            <Typography sx={{ mt: 1, fontSize: 12, color: '#8290A8' }}>
              Organized. Secure. Efficient.
            </Typography>
          </Box>
        </Box>

        <Typography sx={{ fontSize: 12, color: '#8290A8' }}>
          © 2026 AssetHub. All rights reserved.
        </Typography>
      </Box>

      {/* Login Form */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2.5,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 430,
            p: { xs: 3, sm: 4 },
            border: '1px solid #E8EDF5',
            borderRadius: 3,
          }}
        >
          <Box sx={{ mb: 4 }}>
            <Typography
              sx={{ fontSize: 28, fontWeight: 800, color: '#172033' }}
            >
              Welcome back
            </Typography>

            <Typography sx={{ mt: 1, color: '#64748B', fontSize: 14 }}>
              Sign in to continue to your AssetHub account.
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>
              Email address
            </Typography>

            <TextField
              fullWidth
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              sx={{ mb: 2.5 }}
            />

            <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>
              Password
            </Typography>

            <TextField
              fullWidth
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((previous) => !previous)}
                        edge="end"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? (
                          <VisibilityOffRoundedIcon />
                        ) : (
                          <VisibilityRoundedIcon />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ mb: 3 }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              startIcon={!loading && <LockRoundedIcon />}
              sx={{
                py: 1.4,
                bgcolor: '#2563EB',
                '&:hover': { bgcolor: '#1D4ED8' },
              }}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </Box>

          <Typography
            sx={{
              mt: 3,
              textAlign: 'center',
              color: '#94A3B8',
              fontSize: 12,
            }}
          >
            Secure access to your organization
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}
