
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Grid,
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
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';

import { useQuery } from '@tanstack/react-query';
import dashboardService from '../../services/dashboardService';

const statsConfig = [
    {
        label: 'Total Assets',
        key: 'totalAssets',
        icon: <Inventory2OutlinedIcon />,
        color: '#2563EB',
        bg: '#EFF6FF',
    },
    {
        label: 'Available Assets',
        key: 'availableAssets',
        icon: <CheckCircleOutlineRoundedIcon />,
        color: '#16A34A',
        bg: '#F0FDF4',
    },
    {
        label: 'Assigned Assets',
        key: 'assignedAssets',
        icon: <AssignmentIndOutlinedIcon />,
        color: '#7C3AED',
        bg: '#F5F3FF',
    },
    {
        label: 'Under Maintenance',
        key: 'underMaintenanceAssets',
        icon: <BuildOutlinedIcon />,
        color: '#D97706',
        bg: '#FFFBEB',
    },
    {
        label: 'Retired Assets',
        key: 'retiredAssets',
        icon: <RemoveCircleOutlineRoundedIcon />,
        color: '#DC2626',
        bg: '#FEF2F2',
    },
    {
        label: 'Total Employees',
        key: 'totalEmployees',
        icon: <PeopleOutlineRoundedIcon />,
        color: '#0891B2',
        bg: '#ECFEFF',
    },
] as const;

function formatDate(date: string) {
    return new Date(date).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function DashboardPage() {
    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ['dashboard-summary'],
        queryFn: dashboardService.getSummary,
    });

    if (isLoading) {
        return (
            <Box
                sx={{
                    minHeight: '60vh',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (isError || !data) {
        return (
            <Box sx={{ p: 2 }}>
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={() => refetch()}>
                            Retry
                        </Button>
                    }
                >
                    {error instanceof Error
                        ? error.message
                        : 'Unable to load dashboard data.'}
                </Alert>
            </Box>
        );
    }

    const stats = statsConfig.map((stat) => ({
        ...stat,
        value: data[stat.key],
    }));

    const maxCategoryCount = Math.max(
        ...data.categoryDistribution.map((category) => category.assetCount),
        1
    );

    return (
        <Box sx={{ width: '100%' }}>
            {/* Header */}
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
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        Dashboard
                    </Typography>

                    <Typography
                        sx={{ color: 'text.secondary', fontSize: 13, mt: 0.5 }}
                    >
                        Overview of your organization's assets and assignments.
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

            {/* Summary Cards */}
            <Grid container spacing={2.5}>
                {stats.map((stat) => (
                    <Grid key={stat.key} size={{ xs: 12, sm: 6, lg: 4, xl: 2 }}>
                        <Card sx={{ height: '100%' }}>
                            <CardContent sx={{ p: 2.5 }}>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: 1,
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            color: 'text.secondary',
                                            fontSize: 13,
                                            fontWeight: 600,
                                        }}
                                    >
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
                                </Box>

                                <Typography
                                    variant="h4"
                                    sx={{ mt: 2, mb: 0.5, fontWeight: 700 }}
                                >
                                    {stat.value}
                                </Typography>

                                <Typography
                                    sx={{ fontSize: 12, color: 'text.secondary' }}
                                >
                                    {stat.label === 'Total Employees'
                                        ? 'Registered employees'
                                        : 'Asset records'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Category Distribution */}
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, md: 5 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 2.5 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                                Category Distribution
                            </Typography>

                            <Typography
                                sx={{ color: 'text.secondary', fontSize: 12, mt: 0.5, mb: 3 }}
                            >
                                Assets grouped by category
                            </Typography>

                            {data.categoryDistribution.length === 0 ? (
                                <Typography
                                    sx={{ color: 'text.secondary', fontSize: 13, py: 3 }}
                                >
                                    No categories available.
                                </Typography>
                            ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                                    {data.categoryDistribution.map((category) => (
                                        <Box key={category.categoryName} sx={{ width: '100%' }}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    mb: 1,
                                                }}
                                            >
                                                <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                                                    {category.categoryName}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        fontSize: 13,
                                                        color: 'text.secondary',
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {category.assetCount}
                                                </Typography>
                                            </Box>

                                            <Box
                                                sx={{
                                                    width: '100%',
                                                    height: 9,
                                                    bgcolor: '#E2E8F0',
                                                    borderRadius: 5,
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        width: `${(category.assetCount / maxCategoryCount) * 100}%`,
                                                        height: '100%',
                                                        bgcolor: '#2563EB',
                                                        borderRadius: 5,
                                                        transition: 'width 0.3s ease',
                                                    }}
                                                />
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Asset Status */}
                <Grid size={{ xs: 12, md: 7 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 2.5 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                                Asset Status Overview
                            </Typography>

                            <Typography
                                sx={{ color: 'text.secondary', fontSize: 12, mt: 0.5, mb: 3 }}
                            >
                                Current status of all registered assets
                            </Typography>

                            {[
                                {
                                    label: 'Available',
                                    value: data.availableAssets,
                                    color: '#16A34A',
                                },
                                {
                                    label: 'Assigned',
                                    value: data.assignedAssets,
                                    color: '#7C3AED',
                                },
                                {
                                    label: 'Under Maintenance',
                                    value: data.underMaintenanceAssets,
                                    color: '#D97706',
                                },
                                {
                                    label: 'Retired',
                                    value: data.retiredAssets,
                                    color: '#DC2626',
                                },
                            ].map((item) => {
                                const percentage =
                                    data.totalAssets > 0
                                        ? (item.value / data.totalAssets) * 100
                                        : 0;

                                return (
                                    <Box key={item.label} sx={{ mb: 2.5 }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                mb: 1,
                                            }}
                                        >
                                            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                                                {item.label}
                                            </Typography>

                                            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                                                {item.value} ({percentage.toFixed(0)}%)
                                            </Typography>
                                        </Box>

                                        <Box
                                            sx={{
                                                width: '100%',
                                                height: 10,
                                                bgcolor: '#E2E8F0',
                                                borderRadius: 5,
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    width: `${percentage}%`,
                                                    height: '100%',
                                                    bgcolor: item.color,
                                                    borderRadius: 5,
                                                }}
                                            />
                                        </Box>
                                    </Box>
                                );
                            })}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Recent Assignments */}
            <Card sx={{ mt: 3 }}>
                <CardContent sx={{ p: 0 }}>
                    <Box
                        sx={{
                            p: 2.5,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 1,
                        }}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                                Recent Assignments
                            </Typography>

                            <Typography
                                sx={{ color: 'text.secondary', fontSize: 12, mt: 0.5 }}
                            >
                                Latest 5 asset assignment records
                            </Typography>
                        </Box>

                        <Chip
                            label={`${data.recentAssignments.length} Records`}
                            size="small"
                            variant="outlined"
                        />
                    </Box>

                    <Box sx={{ width: '100%', overflowX: 'auto' }}>
                        <Table sx={{ minWidth: 650 }}>
                            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        ASSET NAME
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        EMPLOYEE
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        ASSIGNED DATE
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        STATUS
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {data.recentAssignments.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                                            <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
                                                No assignment records found.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    data.recentAssignments.map((assignment) => (
                                        <TableRow key={assignment.id} hover>
                                            <TableCell>
                                                <Typography sx={{ fontWeight: 600, fontSize: 13 }}>
                                                    {assignment.assetName}
                                                </Typography>
                                            </TableCell>

                                            <TableCell sx={{ fontSize: 13 }}>
                                                {assignment.employeeName}
                                            </TableCell>

                                            <TableCell sx={{ fontSize: 13, color: 'text.secondary' }}>
                                                {formatDate(assignment.assignedAt)}
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={assignment.returnedAt ? 'Returned' : 'Assigned'}
                                                    color={assignment.returnedAt ? 'success' : 'info'}
                                                    variant="outlined"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}
