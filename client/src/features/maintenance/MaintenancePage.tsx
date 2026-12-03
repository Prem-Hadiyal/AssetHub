
import { useMemo, useState } from 'react';
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';

import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import maintenanceService from '../../services/maintenanceService';
import assetService from '../../services/assetService';
import type { CreateMaintenanceRequest, MaintenanceRecord } from '../../types/maintenance';

function formatDate(date: string | null) {
    if (!date) return '-';

    return new Date(date).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

const EMPTY_RECORDS: MaintenanceRecord[] = [];

export default function MaintenancePage() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const [startDialogOpen, setStartDialogOpen] = useState(false);
    const [completeDialogOpen, setCompleteDialogOpen] = useState(false);

    const [selectedMaintenanceId, setSelectedMaintenanceId] = useState('');
    const [selectedAssetId, setSelectedAssetId] = useState('');
    const [issueDescription, setIssueDescription] = useState('');
    const [maintenanceCost, setMaintenanceCost] = useState('');

    const [formError, setFormError] = useState('');

    const maintenanceQuery = useQuery({
        queryKey: ['maintenance-records'],
        queryFn: maintenanceService.getMaintenanceRecords,
    });

    const assetsQuery = useQuery({
        queryKey: ['assets', 1, 100],
        queryFn: () =>
            assetService.getAssets({
                pageNumber: 1,
                pageSize: 100,
            }),
    });

    const records = maintenanceQuery.data ?? EMPTY_RECORDS;
    const assets = assetsQuery.data?.items ?? [];

    // Available status is enum value 0 in the backend.
    const availableAssets = assets.filter((asset) => {
        const status = String(asset.status);
        return status === '0' || status === 'Available';
    });

    const startMutation = useMutation({
        mutationFn: (data: CreateMaintenanceRequest) =>
            maintenanceService.startMaintenance(data),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['maintenance-records'] }),
                queryClient.invalidateQueries({ queryKey: ['assets'] }),
                queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] }),
            ]);

            setStartDialogOpen(false);
            setSelectedAssetId('');
            setIssueDescription('');
            setFormError('');
        },

        onError: () => {
            setFormError('Unable to start maintenance. Please check the selected asset.');
        },
    });

    const completeMutation = useMutation({
        mutationFn: () =>
            maintenanceService.completeMaintenance(
                selectedMaintenanceId,
                maintenanceCost.trim() === ''
                    ? undefined
                    : Number(maintenanceCost)
            ),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['maintenance-records'] }),
                queryClient.invalidateQueries({ queryKey: ['assets'] }),
                queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] }),
            ]);

            setCompleteDialogOpen(false);
            setSelectedMaintenanceId('');
            setMaintenanceCost('');
            setFormError('');
        },

        onError: () => {
            setFormError('Unable to complete maintenance. Please try again.');
        },
    });

    const filteredRecords = useMemo(() => {
        return records.filter((record) => {
            const searchText =
                `${record.assetName} ${record.issueDescription}`.toLowerCase();

            const matchesSearch = searchText.includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === 'All' ||
                (statusFilter === 'Active' && !record.isCompleted) ||
                (statusFilter === 'Completed' && record.isCompleted);

            return matchesSearch && matchesStatus;
        });
    }, [records, search, statusFilter]);

    const activeCount = records.filter((record) => !record.isCompleted).length;
    const completedCount = records.filter((record) => record.isCompleted).length;

    const handleStartMaintenance = () => {
        setFormError('');

        if (!selectedAssetId) {
            setFormError('Please select an asset.');
            return;
        }

        if (issueDescription.trim().length < 5) {
            setFormError('Issue description must be at least 5 characters.');
            return;
        }

        startMutation.mutate({
            assetId: selectedAssetId,
            issueDescription: issueDescription.trim(),
        });
    };

    const handleCompleteMaintenance = () => {
        setFormError('');

        if (
            maintenanceCost.trim() !== '' &&
            (!Number.isFinite(Number(maintenanceCost)) ||
                Number(maintenanceCost) < 0)
        ) {
            setFormError('Please enter a valid maintenance cost.');
            return;
        }

        completeMutation.mutate();
    };

    if (maintenanceQuery.isLoading || assetsQuery.isLoading) {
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

    if (maintenanceQuery.isError || assetsQuery.isError) {
        return (
            <Box sx={{ p: 2 }}>
                <Alert
                    severity="error"
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={() => {
                                maintenanceQuery.refetch();
                                assetsQuery.refetch();
                            }}
                        >
                            Retry
                        </Button>
                    }
                >
                    Unable to load maintenance data. Please try again.
                </Alert>
            </Box>
        );
    }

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
                    mb: 3,
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        Maintenance
                    </Typography>

                    <Typography
                        sx={{ color: 'text.secondary', fontSize: 13, mt: 0.5 }}
                    >
                        Track asset repairs and maintenance records.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddRoundedIcon />}
                    onClick={() => {
                        setFormError('');
                        setStartDialogOpen(true);
                    }}
                >
                    Start Maintenance
                </Button>
            </Box>

            {/* Summary Cards */}
            <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 2.5 }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <Typography sx={{ color: 'text.secondary', fontSize: 13, fontWeight: 600 }}>
                                    Total Records
                                </Typography>

                                <Avatar
                                    variant="rounded"
                                    sx={{ bgcolor: '#EFF6FF', color: '#2563EB' }}
                                >
                                    <BuildOutlinedIcon />
                                </Avatar>
                            </Box>

                            <Typography variant="h4" sx={{ mt: 2, fontWeight: 700 }}>
                                {records.length}
                            </Typography>

                            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                                All maintenance records
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 2.5 }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <Typography sx={{ color: 'text.secondary', fontSize: 13, fontWeight: 600 }}>
                                    Active Maintenance
                                </Typography>

                                <Avatar
                                    variant="rounded"
                                    sx={{ bgcolor: '#FFFBEB', color: '#D97706' }}
                                >
                                    <PendingActionsOutlinedIcon />
                                </Avatar>
                            </Box>

                            <Typography variant="h4" sx={{ mt: 2, fontWeight: 700 }}>
                                {activeCount}
                            </Typography>

                            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                                Currently under maintenance
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 2.5 }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <Typography sx={{ color: 'text.secondary', fontSize: 13, fontWeight: 600 }}>
                                    Completed
                                </Typography>

                                <Avatar
                                    variant="rounded"
                                    sx={{ bgcolor: '#F0FDF4', color: '#16A34A' }}
                                >
                                    <CheckCircleOutlineRoundedIcon />
                                </Avatar>
                            </Box>

                            <Typography variant="h4" sx={{ mt: 2, fontWeight: 700 }}>
                                {completedCount}
                            </Typography>

                            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                                Completed maintenance records
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Records Table */}
            <Card sx={{ mt: 3 }}>
                <CardContent sx={{ p: 0 }}>
                    <Box
                        sx={{
                            p: 2.5,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: { xs: 'stretch', md: 'center' },
                            flexWrap: 'wrap',
                            gap: 2,
                        }}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                                Maintenance Records
                            </Typography>

                            <Typography
                                sx={{ color: 'text.secondary', fontSize: 12, mt: 0.5 }}
                            >
                                View and manage asset maintenance history.
                            </Typography>
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                gap: 1.5,
                                flexWrap: 'wrap',
                            }}
                        >
                            <TextField
                                size="small"
                                placeholder="Search asset or issue..."
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                sx={{ minWidth: { xs: '100%', sm: 220 } }}
                                slotProps={{
                                    input: {
                                        startAdornment: <SearchRoundedIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                                    },
                                }}
                            />

                            <TextField
                                select
                                size="small"
                                label="Status"
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                sx={{ minWidth: 130 }}
                            >
                                <MenuItem value="All">All</MenuItem>
                                <MenuItem value="Active">Active</MenuItem>
                                <MenuItem value="Completed">Completed</MenuItem>
                            </TextField>
                        </Box>
                    </Box>

                    <Box sx={{ width: '100%', overflowX: 'auto' }}>
                        <Table sx={{ minWidth: 850 }}>
                            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        ASSET
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        ISSUE DESCRIPTION
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        STARTED AT
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        COMPLETED AT
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        COST
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        STATUS
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700, color: '#64748B', fontSize: 12 }}>
                                        ACTION
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {filteredRecords.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                                            <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
                                                No maintenance records found.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredRecords.map((record) => (
                                        <TableRow key={record.id} hover>
                                            <TableCell>
                                                <Typography sx={{ fontWeight: 600, fontSize: 13 }}>
                                                    {record.assetName}
                                                </Typography>
                                            </TableCell>

                                            <TableCell sx={{ fontSize: 13, maxWidth: 240 }}>
                                                {record.issueDescription}
                                            </TableCell>

                                            <TableCell sx={{ fontSize: 13, color: 'text.secondary' }}>
                                                {formatDate(record.startedAt)}
                                            </TableCell>

                                            <TableCell sx={{ fontSize: 13, color: 'text.secondary' }}>
                                                {formatDate(record.completedAt)}
                                            </TableCell>

                                            <TableCell sx={{ fontSize: 13 }}>
                                                {record.maintenanceCost !== null
                                                    ? `₹${record.maintenanceCost.toLocaleString('en-IN')}`
                                                    : '-'}
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={record.isCompleted ? 'Completed' : 'Active'}
                                                    color={record.isCompleted ? 'success' : 'warning'}
                                                    variant="outlined"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                {!record.isCompleted && (
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color="success"
                                                        onClick={() => {
                                                            setSelectedMaintenanceId(record.id);
                                                            setMaintenanceCost('');
                                                            setFormError('');
                                                            setCompleteDialogOpen(true);
                                                        }}
                                                    >
                                                        Complete
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Box>
                </CardContent>
            </Card>

            {/* Start Maintenance Dialog */}
            <Dialog
                open={startDialogOpen}
                onClose={() => {
                    if (!startMutation.isPending) {
                        setStartDialogOpen(false);
                        setFormError('');
                    }
                }}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Start Maintenance
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                        {formError && <Alert severity="error">{formError}</Alert>}

                        <TextField
                            select
                            fullWidth
                            label="Select Asset"
                            value={selectedAssetId}
                            onChange={(event) => setSelectedAssetId(event.target.value)}
                            required
                        >
                            {availableAssets.map((asset) => (
                                <MenuItem key={asset.id} value={asset.id}>
                                    {asset.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        {availableAssets.length === 0 && (
                            <Alert severity="info">
                                No available assets found. Only available assets can be sent for maintenance.
                            </Alert>
                        )}

                        <TextField
                            fullWidth
                            multiline
                            minRows={3}
                            label="Issue Description"
                            placeholder="Describe the issue with this asset..."
                            value={issueDescription}
                            onChange={(event) => setIssueDescription(event.target.value)}
                            slotProps={{
                                htmlInput: {
                                    maxLength: 500,
                                },
                            }}
                            helperText={`${issueDescription.length}/500 characters (minimum 5)`}
                            required
                        />
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 2.5, pt: 0 }}>
                    <Button
                        onClick={() => {
                            setStartDialogOpen(false);
                            setFormError('');
                        }}
                        disabled={startMutation.isPending}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleStartMaintenance}
                        disabled={startMutation.isPending || availableAssets.length === 0}
                    >
                        {startMutation.isPending ? 'Starting...' : 'Start Maintenance'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Complete Maintenance Dialog */}
            <Dialog
                open={completeDialogOpen}
                onClose={() => {
                    if (!completeMutation.isPending) {
                        setCompleteDialogOpen(false);
                        setFormError('');
                    }
                }}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Complete Maintenance
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                            Enter the maintenance cost if applicable. This field is optional.
                        </Typography>

                        {formError && <Alert severity="error">{formError}</Alert>}

                        <TextField
                            fullWidth
                            type="number"
                            label="Maintenance Cost (₹)"
                            value={maintenanceCost}
                            onChange={(event) => setMaintenanceCost(event.target.value)}
                            slotProps={{
                                htmlInput: {
                                    min: 0,
                                    step: '0.01',
                                },
                            }}
                        />
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 2.5, pt: 0 }}>
                    <Button
                        onClick={() => {
                            setCompleteDialogOpen(false);
                            setFormError('');
                        }}
                        disabled={completeMutation.isPending}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        color="success"
                        onClick={handleCompleteMaintenance}
                        disabled={completeMutation.isPending}
                    >
                        {completeMutation.isPending ? 'Completing...' : 'Complete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
