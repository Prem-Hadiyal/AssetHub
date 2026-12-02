
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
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
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add,
  Delete,
  Refresh,
  Search,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

import categoryService from '../../services/categoryService';
import type { AssetCategory, CreateCategoryRequest } from '../../types/category';
import { useAuth } from '../../context/useAuth';

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      error.response?.data?.detail ||
      'Something went wrong. Please try again.'
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

// -----------------------------------------------------------------------------
// Add Category Dialog
// -----------------------------------------------------------------------------

interface CategoryFormDialogProps {
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onSave: (data: CreateCategoryRequest) => void;
}

function CategoryFormDialog({
  open,
  loading,
  onClose,
  onSave,
}: CategoryFormDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSave({
      name: name.trim(),
      description: description.trim() || null,
    });
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <Box sx={{ px: 3, pt: 2.5 }}>
        <DialogTitle sx={{ px: 0, py: 1, fontWeight: 700 }}>
          Add Category
        </DialogTitle>

        <Typography
          sx={{
            fontSize: 14,
            color: 'text.secondary',
            mb: 1,
          }}
        >
          Create a new asset category.
        </Typography>
      </Box>

      <Divider />

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Category Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              fullWidth
              required
              autoFocus
              placeholder="e.g. Laptop"
              slotProps={{
                htmlInput: {
                  minLength: 2,
                  maxLength: 100,
                },
              }}
            />

            <TextField
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder="Enter category description..."
              slotProps={{
                htmlInput: {
                  maxLength: 500,
                },
              }}
              helperText="Optional"
            />
          </Box>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            color="inherit"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={loading || name.trim().length < 2}
            sx={{ px: 3 }}
          >
            {loading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              'Create Category'
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

// -----------------------------------------------------------------------------
// Categories Page
// -----------------------------------------------------------------------------

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const isAdmin = user?.role === 'Admin';

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] =
    useState<AssetCategory | null>(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });

  const showSnackbar = (
    message: string,
    severity: 'success' | 'error' = 'success'
  ) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // Fetch categories
  const {
    data: categoryResult,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['categories', page, rowsPerPage, search],
    queryFn: () =>
      categoryService.getCategories(
        page + 1,
        rowsPerPage,
        search.trim()
      ),
  });

  // Create category
  const createMutation = useMutation({
    mutationFn: (data: CreateCategoryRequest) =>
      categoryService.createCategory(data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['asset-categories'] });

      setFormOpen(false);

      showSnackbar('Category created successfully.');
    },

    onError: (mutationError) => {
      showSnackbar(getErrorMessage(mutationError), 'error');
    },
  });

  // Delete category
  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      categoryService.deleteCategory(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['asset-categories'] });

      setCategoryToDelete(null);

      showSnackbar('Category deleted successfully.');
    },

    onError: (mutationError) => {
      showSnackbar(getErrorMessage(mutationError), 'error');
    },
  });

  const categories = categoryResult?.items ?? [];
  const totalCount = categoryResult?.totalCount ?? 0;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleRowsPerPageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  };

  const handleCreate = (data: CreateCategoryRequest) => {
    createMutation.mutate(data);
  };

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      {/* Page Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: 23, sm: 28 },
              fontWeight: 700,
              color: 'text.primary',
            }}
          >
            Asset Categories
          </Typography>

          <Typography
            sx={{
              fontSize: 14,
              color: 'text.secondary',
            }}
          >
            Organize and manage your organization's asset categories.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            width: { xs: '100%', sm: 'auto' },
          }}
        >
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>

          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setFormOpen(true)}
              sx={{ flex: { xs: 1, sm: 'initial' } }}
            >
              Add Category
            </Button>
          )}
        </Box>
      </Box>

      {/* Category Summary */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          width: { xs: '100%', sm: 230 },
        }}
      >
        <Typography
          sx={{
            fontSize: 13,
            color: 'text.secondary',
            mb: 0.75,
          }}
        >
          Total Categories
        </Typography>

        <Typography
          sx={{
            fontSize: 28,
            fontWeight: 700,
            color: 'text.primary',
          }}
        >
          {isLoading ? '...' : totalCount}
        </Typography>
      </Paper>

      {/* Search */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <TextField
          placeholder="Search categories..."
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
          fullWidth
          size="small"
          slotProps={{
            input: {
              startAdornment: (
                <Search sx={{ color: 'text.secondary', mr: 1 }} />
              ),
            },
          }}
        />
      </Paper>

      {/* Categories Table */}
      <Paper
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          overflow: 'hidden',
          width: '100%',
        }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: 17,
              fontWeight: 700,
            }}
          >
            Category List
          </Typography>

          <Typography
            sx={{
              fontSize: 13,
              color: 'text.secondary',
            }}
          >
            {totalCount} records
          </Typography>
        </Box>

        <Divider />

        {isLoading ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 8,
            }}
          >
            <CircularProgress />
          </Box>
        ) : isError ? (
          <Box sx={{ p: 3 }}>
            <Alert severity="error">
              {getErrorMessage(error)}
            </Alert>
          </Box>
        ) : categories.length === 0 ? (
          <Box
            sx={{
              py: 8,
              px: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              No categories found
            </Typography>

            <Typography
              sx={{
                fontSize: 14,
                color: 'text.secondary',
                textAlign: 'center',
              }}
            >
              Try another search or create a new category.
            </Typography>
          </Box>
        ) : (
          <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
            <Table sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'action.hover' }}>
                  <TableCell sx={{ fontWeight: 700 }}>
                    Category Name
                  </TableCell>

                  <TableCell sx={{ fontWeight: 700 }}>
                    Description
                  </TableCell>

                  {isAdmin && (
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 700 }}
                    >
                      Actions
                    </TableCell>
                  )}
                </TableRow>
              </TableHead>

              <TableBody>
                {categories.map((category) => (
                  <TableRow
                    key={category.id}
                    hover
                    sx={{
                      '&:last-child td': {
                        borderBottom: 0,
                      },
                    }}
                  >
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: 'text.primary',
                        }}
                      >
                        {category.name}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: 'text.secondary',
                        }}
                      >
                        {category.description || '-'}
                      </Typography>
                    </TableCell>

                    {isAdmin && (
                      <TableCell align="right">
                        <Tooltip title="Delete category">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() =>
                              setCategoryToDelete(category)
                            }
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Divider />

        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Rows:"
        />
      </Paper>

      {/* Create Dialog */}
      <CategoryFormDialog
        open={formOpen}
        loading={createMutation.isPending}
        onClose={() => setFormOpen(false)}
        onSave={handleCreate}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(categoryToDelete)}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setCategoryToDelete(null);
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Delete Category
        </DialogTitle>

        <DialogContent>
          <Typography
            sx={{
              fontSize: 14,
              color: 'text.secondary',
            }}
          >
            Are you sure you want to delete{' '}
            <Box
              component="span"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
              }}
            >
              {categoryToDelete?.name}
            </Box>
            ?
          </Typography>

          <Alert severity="warning" sx={{ mt: 2 }}>
            A category linked to existing assets may not be deletable.
          </Alert>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            color="inherit"
            onClick={() => setCategoryToDelete(null)}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (categoryToDelete) {
                deleteMutation.mutate(categoryToDelete.id);
              }
            }}
          >
            {deleteMutation.isPending ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              'Delete'
            )}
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
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
