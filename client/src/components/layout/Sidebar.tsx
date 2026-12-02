
import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';

import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';

import { Link as RouterLink, useLocation } from 'react-router-dom';

interface SidebarProps {
  onNavigate?: () => void;
}

const menuItems = [
  { label: 'Dashboard', path: '/', icon: <DashboardRoundedIcon /> },
  { label: 'Assets', path: '/assets', icon: <Inventory2RoundedIcon /> },
  { label: 'Employees', path: '/employees', icon: <PeopleAltRoundedIcon /> },
  { label: 'Categories', path: '/categories', icon: <CategoryRoundedIcon /> },
  { label: 'Assignments', path: '/assignments', icon: <AssignmentRoundedIcon /> },
  { label: 'Maintenance', path: '/maintenance', icon: <BuildRoundedIcon /> },
];

export default function Sidebar({ onNavigate }: SidebarProps) {
  const location = useLocation();

  return (
    <Box
      sx={{
        width: 250,
        height: '100%',
        minHeight: '100vh',
        bgcolor: '#111C35',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Logo */}
      <Box sx={{ px: 3, py: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2,
              bgcolor: '#2563EB',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: 20,
            }}
          >
            A
          </Box>

          <Box>
            <Typography sx={{ fontSize: 20, fontWeight: 800 }}>
              AssetHub
            </Typography>
            <Typography sx={{ fontSize: 11, color: '#94A3B8' }}>
              MANAGEMENT PORTAL
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: '#293650' }} />

      <Typography
        sx={{
          px: 3,
          pt: 3,
          pb: 1,
          color: '#8290A8',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 1,
        }}
      >
        WORKSPACE
      </Typography>

      {/* Navigation */}
      <List sx={{ px: 1.5, py: 0 }}>
        {menuItems.map((item) => {
          const selected = location.pathname === item.path;

          return (
            <ListItemButton
              key={item.path}
              component={RouterLink}
              to={item.path}
              onClick={onNavigate}
              sx={{
                mb: 0.5,
                borderRadius: 2,
                minHeight: 46,
                color: selected ? '#FFFFFF' : '#AAB6CA',
                bgcolor: selected ? '#2563EB' : 'transparent',
                '&:hover': {
                  bgcolor: selected ? '#2563EB' : '#1D2A45',
                  color: '#FFFFFF',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 38,
                  color: 'inherit',
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    sx: {
                      fontSize: 13.5,
                      fontWeight: selected ? 700 : 500,
                    },
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ borderColor: '#293650' }} />

      {/* Footer */}
      <Box sx={{ p: 2.5 }}>
        <Typography sx={{ fontSize: 12, color: '#8290A8' }}>
          AssetHub
        </Typography>
        <Typography sx={{ fontSize: 11, color: '#64748B' }}>
          IT Asset Management System
        </Typography>
      </Box>
    </Box>
  );
}
