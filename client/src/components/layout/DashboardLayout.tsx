
import { useState } from 'react';

import {
    AppBar,
    Avatar,
    Box,
    Drawer,
    IconButton,
    Toolbar,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';

import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';

import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';

const SIDEBAR_WIDTH = 250;

export default function DashboardLayout() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [mobileOpen, setMobileOpen] = useState(false);

    const handleDrawerToggle = () => {
        setMobileOpen((previous) => !previous);
    };

    const handleDrawerClose = () => {
        setMobileOpen(false);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                minHeight: '100vh',
                bgcolor: 'background.default',
            }}
        >
            {/* Desktop Sidebar */}
            {!isMobile && (
                <Drawer
                    variant="permanent"
                    sx={{
                        width: SIDEBAR_WIDTH,
                        flexShrink: 0,
                        '& .MuiDrawer-paper': {
                            width: SIDEBAR_WIDTH,
                            boxSizing: 'border-box',
                            border: 0,
                        },
                    }}
                >
                    <Sidebar />
                </Drawer>
            )}

            {/* Mobile Sidebar */}
            {isMobile && (
                <Drawer
                    variant="temporary"
                    anchor="left"
                    open={mobileOpen}
                    onClose={handleDrawerClose}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        '& .MuiDrawer-paper': {
                            width: SIDEBAR_WIDTH,
                            boxSizing: 'border-box',
                            border: 0,
                        },
                    }}
                >
                    <Sidebar onNavigate={handleDrawerClose} />
                </Drawer>
            )}

            {/* Main Content */}
            <Box
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    width: 0,
                }}
            >
                <AppBar
                    position="sticky"
                    color="inherit"
                    elevation={0}
                    sx={{
                        borderBottom: '1px solid #E8EDF5',
                        bgcolor: '#FFFFFF',
                    }}
                >
                    <Toolbar
                        sx={{
                            justifyContent: 'space-between',
                            minHeight: '72px !important',
                        }}
                    >
                        {/* Mobile Menu Button */}
                        {isMobile && (
                            <IconButton
                                onClick={handleDrawerToggle}
                                edge="start"
                                sx={{ color: '#172033' }}
                                aria-label="Open navigation menu"
                            >
                                <MenuRoundedIcon />
                            </IconButton>
                        )}

                        {!isMobile && <Box />}

                        {/* User Profile */}
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <IconButton sx={{ mr: 2, color: '#64748B' }}>
                                <NotificationsNoneRoundedIcon />
                            </IconButton>

                            <Avatar
                                sx={{
                                    width: 38,
                                    height: 38,
                                    bgcolor: '#DBEAFE',
                                    color: '#1D4ED8',
                                    fontWeight: 700,
                                    fontSize: 14,
                                }}
                            >
                                KM
                            </Avatar>

                            <Box sx={{ ml: 1.5 }}>
                                <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                                    Karan Mehta
                                </Typography>

                                <Typography
                                    sx={{ fontSize: 11, color: 'text.secondary' }}
                                >
                                    Administrator
                                </Typography>
                            </Box>
                        </Box>
                    </Toolbar>
                </AppBar>

                <Box
                    component="main"
                    sx={{
                        p: { xs: 2, sm: 2.5, md: 3.5 },
                    }}
                >
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
}
