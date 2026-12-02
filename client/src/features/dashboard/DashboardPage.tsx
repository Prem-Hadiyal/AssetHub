import {
    Avatar,
    Box,
    Card,
    CardContent,
    Chip,
    Grid,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';

const stats = [
    {
        label: 'Total Assets',
        value: '248',
        change: '+12 this month',
        icon: <Inventory2OutlinedIcon />,
        color: '#2563EB',
        bg: '#EFF6FF',
    },
    {
        label: 'Available Assets',
        value: '86',
        change: 'Ready to assign',
        icon: <CheckCircleOutlineRoundedIcon />,
        color: '#16A34A',
        bg: '#F0FDF4',
    },
    {
        label: 'Assigned Assets',
        value: '142',
        change: 'Currently in use',
        icon: <AssignmentIndOutlinedIcon />,
        color: '#7C3AED',
        bg: '#F5F3FF',
    },
    {
        label: 'Under Maintenance',
        value: '20',
        change: 'Needs attention',
        icon: <BuildOutlinedIcon />,
        color: '#D97706',
        bg: '#FFFBEB',
    },
];

const recentAssets = [
    { name: 'Dell Latitude 5450', tag: 'AST-003', category: 'Laptop', status: 'Available' },
    { name: 'HP EliteBook 840', tag: 'AST-002', category: 'Laptop', status: 'Available' },
    { name: 'Logitech MX Master 3', tag: 'AST-004', category: 'Accessories', status: 'Assigned' },
    { name: 'Dell UltraSharp Monitor', tag: 'AST-005', category: 'Monitor', status: 'Maintenance' },
];

export default function DashboardPage() {
    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', md: 'center' },
                    flexWrap: 'wrap',
                    gap: 2,
                    mb: 3.5,
                }}
            >
                <Box>
                    <Typography variant="h5">Dashboard</Typography>
                    <Typography sx={{ color: "text.secondary", fontSize: 13, mt: 0.5 }}>
                        Welcome back, Karan. Here's what's happening with your assets.
                    </Typography>
                </Box>

                <Chip
                    icon={<TrendingUpRoundedIcon />}
                    label="System Overview"
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                />
            </Box>

            <Grid container spacing={2.5}>
                {stats.map((stat) => (
                    <Grid key={stat.label} size={{ xs: 12, sm: 6, xl: 3 }}>
                        <Card sx={{ height: '100%' }}>
                            <CardContent sx={{ p: 2.5 }}>
                                <Stack sx={{ direction: "row", justifyContent: "space-between", alignItems: "center" }}>
                                    <Typography sx={{ color: "text.secondary", fontSize: 13, fontWeight: 600 }}>
                                        {stat.label}
                                    </Typography>
                                    <Avatar
                                        variant="rounded"
                                        sx={{
                                            bgcolor: stat.bg,
                                            color: stat.color,
                                            width: 42,
                                            height: 42,
                                        }}
                                    >
                                        {stat.icon}
                                    </Avatar>
                                </Stack>

                                <Typography variant="h4" sx={{ mt: 2, mb: 0.5 }}>
                                    {stat.value}
                                </Typography>

                                <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                                    {stat.change}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Card sx={{ mt: 3 }}>
                <CardContent sx={{ p: 0 }}>
                    <Box
                        sx={{
                            p: 2.5,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Box>
                            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                                Recent Assets
                            </Typography>
                            <Typography sx={{ color: "text.secondary", fontSize: 12, mt: 0.5 }}>
                                Overview of recently added assets
                            </Typography>
                        </Box>
                        <Chip label="Latest records" size="small" variant="outlined" />
                    </Box>

                    <Table>
                        <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                    ASSET NAME
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                    ASSET TAG
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                    CATEGORY
                                </TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                    STATUS
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {recentAssets.map((asset) => (
                                <TableRow key={asset.tag} hover>
                                    <TableCell sx={{ fontWeight: 600, fontSize: 13 }}>
                                        {asset.name}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: 13, color: 'text.secondary' }}>
                                        {asset.tag}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: 13 }}>
                                        {asset.category}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={asset.status}
                                            color={
                                                asset.status === 'Available'
                                                    ? 'success'
                                                    : asset.status === 'Assigned'
                                                        ? 'info'
                                                        : 'warning'
                                            }
                                            variant="outlined"
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </Box>
    );
}