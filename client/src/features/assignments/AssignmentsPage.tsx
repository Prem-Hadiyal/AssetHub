
import { useState, type FormEvent } from 'react';
import axios from 'axios';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import {
  Add,
  AssignmentReturned,
  Refresh,
  Search,
} from '@mui/icons-material';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import assignmentService from '../../services/assignmentService';
import assetService from '../../services/assetService';
import employeeService from '../../services/employeeService';

import type {
  Assignment,
  CreateAssignmentRequest,
} from '../../types/assignment';

import type { Asset } from '../../types/asset';

type StatusFilter = 'all' | 'active' | 'returned';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: 'success' | 'error';
}

const getErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.detail ??
      error.response?.data?.message ??
      fallback
    );
  }

  return fallback;
};

const isAvailableAsset = (asset: Asset): boolean => {
  return (
    asset.status === 0 ||
    asset.status === '0' ||
    asset.status === 'Available'
  );
};

const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const AssignmentsPage = () => {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all');

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [openAssignDialog, setOpenAssignDialog] =
    useState(false);

  const [openReturnDialog, setOpenReturnDialog] =
    useState(false);

  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);

  const [assetId, setAssetId] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Fetch assignments
  const assignmentsQuery = useQuery({
    queryKey: ['assignments'],
    queryFn: assignmentService.getAssignments,
  });

  // Fetch assets for assignment dropdown
  const assetsQuery = useQuery({
    queryKey: ['assignment-assets'],
    queryFn: () =>
      assetService.getAssets({
        pageNumber: 1,
        pageSize: 100,
      }),
  });

  // Fetch employees for assignment dropdown
  const employeesQuery = useQuery({
    queryKey: ['assignment-employees'],
    queryFn: () =>
      employeeService.getEmployees({
        pageNumber: 1,
        pageSize: 100,
      }),
  });

  const assignments = assignmentsQuery.data ?? [];

  const assets = assetsQuery.data?.items ?? [];

  const employees = employeesQuery.data?.items ?? [];

  // Only available assets can be assigned
  const availableAssets = assets.filter(isAvailableAsset);

  // Only active employees can receive assets
  const activeEmployees = employees.filter(
    (employee) => employee.isActive
  );

  // Assign asset mutation
  const assignMutation = useMutation({
    mutationFn: (data: CreateAssignmentRequest) =>
      assignmentService.assignAsset(data),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['assignments'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['assignment-assets'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['assets'],
        }),
      ]);

      setOpenAssignDialog(false);
      setAssetId('');
      setEmployeeId('');

      setSnackbar({
        open: true,
        message: 'Asset assigned successfully.',
        severity: 'success',
      });
    },

    onError: (error: unknown) => {
      setSnackbar({
        open: true,
        message: getErrorMessage(
          error,
          'Unable to assign asset.'
        ),
        severity: 'error',
      });
    },
  });

  // Return asset mutation
  const returnMutation = useMutation({
    mutationFn: (id: string) =>
      assignmentService.returnAsset(id),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['assignments'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['assignment-assets'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['assets'],
        }),
      ]);

      setOpenReturnDialog(false);
      setSelectedAssignment(null);

      setSnackbar({
        open: true,
        message: 'Asset returned successfully.',
        severity: 'success',
      });
    },

    onError: (error: unknown) => {
      setSnackbar({
        open: true,
        message: getErrorMessage(
          error,
          'Unable to return asset.'
        ),
        severity: 'error',
      });
    },
  });

  const handleAssign = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!assetId || !employeeId) {
      return;
    }

    assignMutation.mutate({
      assetId,
      employeeId,
    });
  };

  const handleReturn = () => {
    if (!selectedAssignment) {
      return;
    }

    returnMutation.mutate(selectedAssignment.assetId);
  };

  // Search and status filtering
  const filteredAssignments = assignments.filter(
    (assignment) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        assignment.assetName
          .toLowerCase()
          .includes(searchText) ||
        assignment.employeeName
          .toLowerCase()
          .includes(searchText);

      const isActive = assignment.returnedAt === null;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && isActive) ||
        (statusFilter === 'returned' && !isActive);

      return matchesSearch && matchesStatus;
    }
  );

  const paginatedAssignments = filteredAssignments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleStatusFilter = (value: StatusFilter) => {
    setStatusFilter(value);
    setPage(0);
  };

  const handleOpenAssignDialog = () => {
    setAssetId('');
    setEmployeeId('');
    setOpenAssignDialog(true);
  };

  const handleCloseAssignDialog = () => {
    if (assignMutation.isPending) {
      return;
    }

    setOpenAssignDialog(false);
    setAssetId('');
    setEmployeeId('');
  };

  const handleCloseReturnDialog = () => {
    if (returnMutation.isPending) {
      return;
    }

    setOpenReturnDialog(false);
    setSelectedAssignment(null);
  };

  const isLoading =
    assignmentsQuery.isLoading ||
    assetsQuery.isLoading ||
    employeesQuery.isLoading;

  const hasError =
    assignmentsQuery.isError ||
    assetsQuery.isError ||
    employeesQuery.isError;

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 300,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (hasError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                void assignmentsQuery.refetch();
                void assetsQuery.refetch();
                void employeesQuery.refetch();
              }}
            >
              Retry
            </Button>
          }
        >
          Unable to load assignment data. Please try again.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Page Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography
            variant="h5"
            sx={{ mb: 0.5, fontWeight: 700 }}
          >
            Asset Assignments
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{}}
          >
            Assign assets to employees and manage returns.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => {
              void assignmentsQuery.refetch();
              void assetsQuery.refetch();
              void employeesQuery.refetch();
            }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenAssignDialog}
            disabled={
              availableAssets.length === 0 ||
              activeEmployees.length === 0
            }
          >
            Assign Asset
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(3, 1fr)',
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Paper sx={{ p: 2 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1 }}
          >
            Total Assignments
          </Typography>

          <Typography
            variant="h4"
            sx={{fontWeight: 700}}
          >
            {assignments.length}
          </Typography>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1 }}
          >
            Currently Assigned
          </Typography>

          <Typography
            variant="h4"
            color="warning.main"
            sx={{fontWeight: 700}}
          >
            {
              assignments.filter(
                (item) => item.returnedAt === null
              ).length
            }
          </Typography>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1 }}
          >
            Returned Assets
          </Typography>

          <Typography
            variant="h4"
            color="success.main"
            sx={{fontWeight: 700}}
          >
            {
              assignments.filter(
                (item) => item.returnedAt !== null
              ).length
            }
          </Typography>
        </Paper>
      </Box>

      {/* Search and Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexDirection: { xs: 'column', sm: 'row' },
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search asset or employee..."
            value={search}
            onChange={(event) =>
              handleSearch(event.target.value)
            }
            slotProps={{
              input: {
                startAdornment: (
                  <Search
                    sx={{
                      mr: 1,
                      color: 'text.secondary',
                    }}
                  />
                ),
              },
            }}
          />

          <TextField
            select
            size="small"
            label="Assignment Status"
            value={statusFilter}
            onChange={(event) =>
              handleStatusFilter(
                event.target.value as StatusFilter
              )
            }
            sx={{
              minWidth: { xs: '100%', sm: 200 },
            }}
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="active">Currently Assigned</MenuItem>
            <MenuItem value="returned">Returned</MenuItem>
          </TextField>
        </Box>
      </Paper>

      {/* Assignments Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <strong>Asset</strong>
              </TableCell>

              <TableCell>
                <strong>Employee</strong>
              </TableCell>

              <TableCell>
                <strong>Assigned Date</strong>
              </TableCell>

              <TableCell>
                <strong>Returned Date</strong>
              </TableCell>

              <TableCell>
                <strong>Status</strong>
              </TableCell>

              <TableCell align="center">
                <strong>Action</strong>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedAssignments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Box sx={{ py: 4 }}>
                    <Typography
                      color="text.secondary"
                      sx={{}}
                    >
                      No assignments found.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              paginatedAssignments.map((assignment) => {
                const isActive =
                  assignment.returnedAt === null;

                return (
                  <TableRow
                    key={assignment.id}
                    hover
                  >
                    <TableCell>
                      <Typography
                        sx={{fontWeight: 600}}
                      >
                        {assignment.assetName}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{}}
                      >
                        {assignment.assetId}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {assignment.employeeName}
                    </TableCell>

                    <TableCell>
                      {formatDate(assignment.assignedAt)}
                    </TableCell>

                    <TableCell>
                      {assignment.returnedAt
                        ? formatDate(assignment.returnedAt)
                        : '-'}
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={
                          isActive ? 'Assigned' : 'Returned'
                        }
                        color={
                          isActive ? 'warning' : 'success'
                        }
                        variant="outlined"
                      />
                    </TableCell>

                    <TableCell align="center">
                      {isActive ? (
                        <Button
                          size="small"
                          color="success"
                          variant="outlined"
                          startIcon={<AssignmentReturned />}
                          onClick={() => {
                            setSelectedAssignment(assignment);
                            setOpenReturnDialog(true);
                          }}
                        >
                          Return
                        </Button>
                      ) : (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{}}
                        >
                          Completed
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <Divider />

        <TablePagination
          component="div"
          count={filteredAssignments.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </TableContainer>

      {/* Assign Asset Dialog */}
      <Dialog
        open={openAssignDialog}
        onClose={handleCloseAssignDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Assign Asset</DialogTitle>

        <Box
          component="form"
          onSubmit={handleAssign}
        >
          <DialogContent>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Select an available asset and an active employee.
            </Typography>

            <TextField
              select
              fullWidth
              required
              label="Select Asset"
              value={assetId}
              onChange={(event) =>
                setAssetId(event.target.value)
              }
              sx={{ mb: 2 }}
            >
              {availableAssets.map((asset) => (
                <MenuItem
                  key={asset.id}
                  value={asset.id}
                >
                  {asset.name} ({asset.assetTag})
                </MenuItem>
              ))}
            </TextField>

            {availableAssets.length === 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                No available assets found.
              </Alert>
            )}

            <TextField
              select
              fullWidth
              required
              label="Select Employee"
              value={employeeId}
              onChange={(event) =>
                setEmployeeId(event.target.value)
              }
            >
              {activeEmployees.map((employee) => (
                <MenuItem
                  key={employee.id}
                  value={employee.id}
                >
                  {employee.firstName} {employee.lastName}
                  {' - '}
                  {employee.department}
                </MenuItem>
              ))}
            </TextField>

            {activeEmployees.length === 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                No active employees found.
              </Alert>
            )}

            {assignMutation.isError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {getErrorMessage(
                  assignMutation.error,
                  'Unable to assign asset.'
                )}
              </Alert>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={handleCloseAssignDialog}
              disabled={assignMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={
                !assetId ||
                !employeeId ||
                assignMutation.isPending
              }
            >
              {assignMutation.isPending
                ? 'Assigning...'
                : 'Assign Asset'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Return Confirmation Dialog */}
      <Dialog
        open={openReturnDialog}
        onClose={handleCloseReturnDialog}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Return Asset</DialogTitle>

        <DialogContent>
          <Typography sx={{ mb: 1 }}>
            Are you sure you want to return this asset?
          </Typography>

          {selectedAssignment && (
            <Box
              sx={{
                backgroundColor: 'action.hover',
                p: 2,
                borderRadius: 1,
              }}
            >
              <Typography sx={{ fontWeight: 600 }}>
                {selectedAssignment.assetName}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{}}
              >
                Assigned to: {selectedAssignment.employeeName}
              </Typography>
            </Box>
          )}

          {returnMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {getErrorMessage(
                returnMutation.error,
                'Unable to return asset.'
              )}
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCloseReturnDialog}
            disabled={returnMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="success"
            onClick={handleReturn}
            disabled={returnMutation.isPending}
          >
            {returnMutation.isPending
              ? 'Returning...'
              : 'Confirm Return'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar((previous) => ({
            ...previous,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((previous) => ({
              ...previous,
              open: false,
            }))
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AssignmentsPage;
