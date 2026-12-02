
import { useState, type FormEvent } from 'react';
import axios from 'axios';

import { Alert, Box, Button, CircularProgress,
    Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, MenuItem,
    Paper, Snackbar, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, 
    TableRow, TextField, Tooltip, Typography,
} from '@mui/material';

import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import employeeService from '../../services/employeeService';

import type {
    Employee,
    CreateEmployeeRequest,
    UpdateEmployeeRequest,
} from '../../types/employee';

import { useAuth } from '../../context/useAuth';

interface EmployeeDialogProps {
    open: boolean;
    employee: Employee | null;
    onClose: () => void;
    onSave: (
        data: CreateEmployeeRequest | UpdateEmployeeRequest
    ) => void;
    loading: boolean;
}

function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        return (
            error.response?.data?.message ||
            error.response?.data?.detail ||
            error.response?.data?.title ||
            error.message ||
            'Something went wrong.'
        );
    }

    return 'Something went wrong. Please try again.';
}

function EmployeeFormDialog({
    open,
    employee,
    onClose,
    onSave,
    loading,
}: EmployeeDialogProps) {
    const [firstName, setFirstName] = useState(
        employee?.firstName ?? ''
    );

    const [lastName, setLastName] = useState(
        employee?.lastName ?? ''
    );

    const [email, setEmail] = useState(
        employee?.email ?? ''
    );

    const [department, setDepartment] = useState(
        employee?.department ?? ''
    );

    const [isActive, setIsActive] = useState(
        employee?.isActive ?? true
    );

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const data: CreateEmployeeRequest | UpdateEmployeeRequest = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            department: department.trim(),
            ...(employee ? { isActive } : {}),
        };

        onSave(data);
    };

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="sm"
        >
            <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{ width: '100%' }}
            >
                <DialogTitle sx={{ pb: 1 }}>
                    <Typography
                        variant="h6"
                        sx={{ fontWeight: 700 }}
                    >
                        {employee ? 'Edit Employee' : 'Add Employee'}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                    >
                        {employee
                            ? 'Update employee information.'
                            : 'Enter the details of the new employee.'}
                    </Typography>
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ pt: 3 }}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: '1fr 1fr',
                            },
                            gap: 2,
                        }}
                    >
                        <TextField
                            label="First Name"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                            fullWidth
                            slotProps={{
                                htmlInput: {
                                    minLength: 2,
                                    maxLength: 50,
                                },
                            }}
                        />

                        <TextField
                            label="Last Name"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                            fullWidth
                            slotProps={{
                                htmlInput: {
                                    minLength: 2,
                                    maxLength: 50,
                                },
                            }}
                        />

                        <TextField
                            label="Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            fullWidth
                            sx={{
                                gridColumn: { xs: '1', sm: '1 / -1' },
                            }}
                            slotProps={{
                                htmlInput: {
                                    maxLength: 100,
                                },
                            }}
                        />

                        <TextField
                            label="Department"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            required
                            fullWidth
                            sx={{
                                gridColumn: { xs: '1', sm: '1 / -1' },
                            }}
                            slotProps={{
                                htmlInput: {
                                    minLength: 2,
                                    maxLength: 100,
                                },
                            }}
                        />

                        {employee && (
                            <TextField
                                select
                                label="Status"
                                value={isActive ? 'true' : 'false'}
                                onChange={(e) =>
                                    setIsActive(e.target.value === 'true')
                                }
                                fullWidth
                                sx={{
                                    gridColumn: { xs: '1', sm: '1 / -1' },
                                }}
                            >
                                <MenuItem value="true">Active</MenuItem>
                                <MenuItem value="false">Inactive</MenuItem>
                            </TextField>
                        )}
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button
                        onClick={onClose}
                        disabled={loading}
                        color="inherit"
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                    >
                        {loading
                            ? 'Saving...'
                            : employee
                                ? 'Update Employee'
                                : 'Add Employee'}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default function EmployeesPage() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const [search, setSearch] = useState('');
    const [department, setDepartment] = useState('');
    const [status, setStatus] = useState('all');

    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] =
        useState<Employee | null>(null);

    const [employeeToDelete, setEmployeeToDelete] =
        useState<Employee | null>(null);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success' as 'success' | 'error',
    });

    const isAdmin = user?.role === 'Admin';

    const isActiveFilter =
        status === 'all' ? null : status === 'active';

    const employeesQuery = useQuery({
        queryKey: [
            'employees',
            page,
            pageSize,
            search,
            department,
            status,
        ],
        queryFn: () =>
            employeeService.getEmployees({
                pageNumber: page + 1,
                pageSize,
                search,
                department,
                isActive: isActiveFilter,
            }),
        enabled: isAdmin,
    });

    const createMutation = useMutation({
        mutationFn: (data: CreateEmployeeRequest) =>
            employeeService.createEmployee(data),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['employees'],
            });

            setDialogOpen(false);
            setSnackbar({
                open: true,
                message: 'Employee created successfully.',
                severity: 'success',
            });
        },

        onError: (error) => {
            setSnackbar({
                open: true,
                message: getErrorMessage(error),
                severity: 'error',
            });
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string;
            data: UpdateEmployeeRequest;
        }) => employeeService.updateEmployee(id, data),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['employees'],
            });

            setDialogOpen(false);
            setSelectedEmployee(null);

            setSnackbar({
                open: true,
                message: 'Employee updated successfully.',
                severity: 'success',
            });
        },

        onError: (error) => {
            setSnackbar({
                open: true,
                message: getErrorMessage(error),
                severity: 'error',
            });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) =>
            employeeService.deleteEmployee(id),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['employees'],
            });

            setEmployeeToDelete(null);

            setSnackbar({
                open: true,
                message: 'Employee deleted successfully.',
                severity: 'success',
            });
        },

        onError: (error) => {
            setSnackbar({
                open: true,
                message: getErrorMessage(error),
                severity: 'error',
            });
        },
    });

    const handleSave = (
        data: CreateEmployeeRequest | UpdateEmployeeRequest
    ) => {
        if (selectedEmployee) {
            updateMutation.mutate({
                id: selectedEmployee.id,
                data: data as UpdateEmployeeRequest,
            });
        } else {
            createMutation.mutate(data as CreateEmployeeRequest);
        }
    };

    const handleAdd = () => {
        setSelectedEmployee(null);
        setDialogOpen(true);
    };

    const handleEdit = (employee: Employee) => {
        setSelectedEmployee(employee);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        if (createMutation.isPending || updateMutation.isPending) {
            return;
        }

        setDialogOpen(false);
        setSelectedEmployee(null);
    };

    const employees = employeesQuery.data?.items ?? [];
    const totalCount = employeesQuery.data?.totalCount ?? 0;

    if (!isAdmin) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error">
                    You are not authorized to access employees.
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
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
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="h5"
                        sx={{ fontWeight: 700 }}
                    >
                        Employees
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                    >
                        Manage your organization's employees.
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flexWrap: 'wrap',
                    }}
                >
                    <Button
                        variant="outlined"
                        startIcon={<RefreshRoundedIcon />}
                        onClick={() => employeesQuery.refetch()}
                    >
                        Refresh
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<AddRoundedIcon />}
                        onClick={handleAdd}
                    >
                        Add Employee
                    </Button>
                </Box>
            </Box>

            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                }}
            >
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: '2fr 1fr 1fr',
                        },
                        gap: 2,
                    }}
                >
                    <TextField
                        size="small"
                        placeholder="Search name or email..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(0);
                        }}
                        fullWidth
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <SearchRoundedIcon
                                        sx={{ mr: 1, color: 'text.secondary' }}
                                    />
                                ),
                            },
                        }}
                    />

                    <TextField
                        size="small"
                        label="Department"
                        placeholder="All departments"
                        value={department}
                        onChange={(e) => {
                            setDepartment(e.target.value);
                            setPage(0);
                        }}
                        fullWidth
                    />

                    <TextField
                        select
                        size="small"
                        label="Status"
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            setPage(0);
                        }}
                        fullWidth
                    >
                        <MenuItem value="all">All Status</MenuItem>
                        <MenuItem value="active">Active</MenuItem>
                        <MenuItem value="inactive">Inactive</MenuItem>
                    </TextField>
                </Box>
            </Paper>

            {employeesQuery.isError && (
                <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={() => employeesQuery.refetch()}
                        >
                            Retry
                        </Button>
                    }
                >
                    {getErrorMessage(employeesQuery.error)}
                </Alert>
            )}

            <Paper
                elevation={0}
                sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    overflow: 'hidden',
                }}
            >
                {employeesQuery.isLoading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            minHeight: 250,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ backgroundColor: 'action.hover' }}>
                                        <TableCell sx={{ fontWeight: 700 }}>
                                            Employee
                                        </TableCell>

                                        <TableCell sx={{ fontWeight: 700 }}>
                                            Email
                                        </TableCell>

                                        <TableCell sx={{ fontWeight: 700 }}>
                                            Department
                                        </TableCell>

                                        <TableCell sx={{ fontWeight: 700 }}>
                                            Status
                                        </TableCell>

                                        <TableCell
                                            align="right"
                                            sx={{ fontWeight: 700 }}
                                        >
                                            Actions
                                        </TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {employees.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5}>
                                                <Box
                                                    sx={{
                                                        py: 5,
                                                        textAlign: 'center',
                                                    }}
                                                >
                                                    <Typography
                                                        variant="body1"
                                                        sx={{ fontWeight: 600 }}
                                                    >
                                                        No employees found
                                                    </Typography>

                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{ mt: 0.5 }}
                                                    >
                                                        Try changing your search or filters.
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        employees.map((employee) => (
                                            <TableRow key={employee.id} hover>
                                                <TableCell>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{ fontWeight: 600 }}
                                                    >
                                                        {employee.firstName} {employee.lastName}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{ color: 'text.secondary' }}
                                                    >
                                                        {employee.email}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    {employee.department}
                                                </TableCell>

                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            px: 1.2,
                                                            py: 0.5,
                                                            borderRadius: 5,
                                                            fontSize: 12,
                                                            fontWeight: 600,
                                                            color: employee.isActive
                                                                ? 'success.dark'
                                                                : 'text.secondary',
                                                            backgroundColor: employee.isActive
                                                                ? 'success.light'
                                                                : 'action.selected',
                                                        }}
                                                    >
                                                        {employee.isActive ? 'Active' : 'Inactive'}
                                                    </Box>
                                                </TableCell>

                                                <TableCell align="right">
                                                    <Tooltip title="Edit Employee">
                                                        <IconButton
                                                            color="primary"
                                                            onClick={() => handleEdit(employee)}
                                                            size="small"
                                                        >
                                                            <EditOutlinedIcon />
                                                        </IconButton>
                                                    </Tooltip>

                                                    <Tooltip title="Delete Employee">
                                                        <IconButton
                                                            color="error"
                                                            onClick={() =>
                                                                setEmployeeToDelete(employee)
                                                            }
                                                            size="small"
                                                        >
                                                            <DeleteOutlineRoundedIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Divider />

                        <TablePagination
                            component="div"
                            count={totalCount}
                            page={page}
                            onPageChange={(_, newPage) => setPage(newPage)}
                            rowsPerPage={pageSize}
                            onRowsPerPageChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setPage(0);
                            }}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                        />
                    </>
                )}
            </Paper>

            <EmployeeFormDialog
                key={selectedEmployee?.id ?? 'new-employee'}
                open={dialogOpen}
                employee={selectedEmployee}
                onClose={handleCloseDialog}
                onSave={handleSave}
                loading={
                    createMutation.isPending || updateMutation.isPending
                }
            />

            <Dialog
                open={Boolean(employeeToDelete)}
                onClose={() => {
                    if (!deleteMutation.isPending) {
                        setEmployeeToDelete(null);
                    }
                }}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>
                    <Typography
                        variant="h6"
                        sx={{ fontWeight: 700 }}
                    >
                        Delete Employee?
                    </Typography>
                </DialogTitle>

                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        Are you sure you want to delete this employee?
                    </Typography>

                    {employeeToDelete && (
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 700 }}
                        >
                            {employeeToDelete.firstName} {employeeToDelete.lastName}
                        </Typography>
                    )}

                    <Alert severity="warning" sx={{ mt: 2 }}>
                        This action cannot be undone.
                    </Alert>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button
                        color="inherit"
                        onClick={() => setEmployeeToDelete(null)}
                        disabled={deleteMutation.isPending}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="error"
                        variant="contained"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                            if (employeeToDelete) {
                                deleteMutation.mutate(employeeToDelete.id);
                            }
                        }}
                    >
                        {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() =>
                    setSnackbar((prev) => ({
                        ...prev,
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
                        setSnackbar((prev) => ({
                            ...prev,
                            open: false,
                        }))
                    }
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
