
import { useState, type FormEvent } from 'react';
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
  IconButton,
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
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add,
  Delete,
  Edit,
  Search,
  Refresh,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

import assetService from '../../services/assetService';
import type {
  Asset,
  AssetCategory,
  CreateAssetRequest,
  UpdateAssetRequest,
} from '../../types/asset';
import { useAuth } from '../../context/useAuth';

type AssetStatusColor = 'success' | 'info' | 'warning' | 'default';

interface AssetFormDialogProps {
  open: boolean;
  asset: Asset | null;
  categories: AssetCategory[];
  loading: boolean;
  onClose: () => void;
  onSave: (data: CreateAssetRequest | UpdateAssetRequest) => void;
}

function getStatusLabel(status: number | string): string {
  if (typeof status === 'string') {
    switch (status.toLowerCase()) {
      case 'available':
        return 'Available';
      case 'assigned':
        return 'Assigned';
      case 'undermaintenance':
      case 'under_maintenance':
        return 'Under Maintenance';
      case 'retired':
        return 'Retired';
      default:
        return status;
    }
  }

  switch (status) {
    case 0:
      return 'Available';
    case 1:
      return 'Assigned';
    case 2:
      return 'Under Maintenance';
    case 3:
      return 'Retired';
    default:
      return 'Unknown';
  }
}

function getStatusColor(status: number | string): AssetStatusColor {
  const label = getStatusLabel(status);

  switch (label) {
    case 'Available':
      return 'success';
    case 'Assigned':
      return 'info';
    case 'Under Maintenance':
      return 'warning';
    default:
      return 'default';
  }
}

function formatDate(date: string | null): string {
  if (!date) return '-';

  const parsedDate = new Date(`${date.substring(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return '-';

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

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
// Asset Form Dialog
// -----------------------------------------------------------------------------

function AssetFormDialog({
  open,
  asset,
  categories,
  loading,
  onClose,
  onSave,
}: AssetFormDialogProps) {
  const [name, setName] = useState('');
  const [assetTag, setAssetTag] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [warrantyExpiryDate, setWarrantyExpiryDate] = useState('');

  const isEditMode = Boolean(asset);

  const resetForm = () => {
    setName(asset?.name ?? '');
    setAssetTag(asset?.assetTag ?? '');
    setSerialNumber(asset?.serialNumber ?? '');
    setCategoryId(asset?.categoryId ?? '');
    setPurchaseDate(asset?.purchaseDate?.substring(0, 10) ?? '');
    setPurchasePrice(
      asset?.purchasePrice !== undefined
        ? String(asset.purchasePrice)
        : ''
    );
    setWarrantyExpiryDate(
      asset?.warrantyExpiryDate?.substring(0, 10) ?? ''
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const commonData = {
      name: name.trim(),
      serialNumber: serialNumber.trim() || null,
      categoryId,
      purchaseDate,
      purchasePrice: Number(purchasePrice),
      warrantyExpiryDate: warrantyExpiryDate || null,
    };

    if (isEditMode) {
      const updateData: UpdateAssetRequest = commonData;
      onSave(updateData);
    } else {
      const createData: CreateAssetRequest = {
        ...commonData,
        assetTag: assetTag.trim(),
      };
      onSave(createData);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        transition: {
          onEntered: resetForm,
        },
      }}
    >
      <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
        <DialogTitle sx={{ px: 0, py: 1, fontWeight: 700 }}>
          {isEditMode ? 'Edit Asset' : 'Add New Asset'}
        </DialogTitle>

        <Typography
          sx={{
            color: 'text.secondary',
            fontSize: 14,
            mb: 1,
          }}
        >
          {isEditMode
            ? 'Update the asset information below.'
            : 'Enter the details to register a new asset.'}
        </Typography>
      </Box>

      <Divider />

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
            }}
          >
            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField
                label="Asset Name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                fullWidth
                required
                slotProps={{
                  htmlInput: { minLength: 2, maxLength: 100 },
                }}
                placeholder="e.g. Dell Latitude 5450"
              />
            </Box>

            <TextField
              label="Asset Tag"
              value={assetTag}
              onChange={(event) => setAssetTag(event.target.value)}
              fullWidth
              required={!isEditMode}
              disabled={isEditMode}
              helperText={
                isEditMode
                  ? 'Asset tag cannot be changed.'
                  : 'Unique asset identification number.'
              }
              slotProps={{
                htmlInput: { maxLength: 50 },
              }}
            />

            <TextField
              label="Serial Number"
              value={serialNumber}
              onChange={(event) => setSerialNumber(event.target.value)}
              fullWidth
              slotProps={{
                htmlInput: { maxLength: 100 },
              }}
            />

            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField
                select
                label="Category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                fullWidth
                required
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <TextField
              label="Purchase Date"
              type="date"
              value={purchaseDate}
              onChange={(event) => setPurchaseDate(event.target.value)}
              fullWidth
              required
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />

            <TextField
              label="Purchase Price (₹)"
              type="number"
              value={purchasePrice}
              onChange={(event) => setPurchasePrice(event.target.value)}
              fullWidth
              required
              slotProps={{
                htmlInput: { min: 0.01, step: 0.01 },
              }}
            />

            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField
                label="Warranty Expiry Date"
                type="date"
                value={warrantyExpiryDate}
                onChange={(event) =>
                  setWarrantyExpiryDate(event.target.value)
                }
                fullWidth
                slotProps={{
                  inputLabel: { shrink: true },
                }}
                helperText="Optional"
              />
            </Box>
          </Box>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={loading}>
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={
              loading ||
              !name.trim() ||
              !categoryId ||
              !purchaseDate ||
              !purchasePrice ||
              (!isEditMode && !assetTag.trim())
            }
            sx={{ px: 3 }}
          >
            {loading ? (
              <CircularProgress size={22} color="inherit" />
            ) : isEditMode ? (
              'Save Changes'
            ) : (
              'Create Asset'
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

// -----------------------------------------------------------------------------
// Assets Page
// -----------------------------------------------------------------------------

export default function AssetsPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const isAdmin = user?.role === 'Admin';

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [deleteAsset, setDeleteAsset] = useState<Asset | null>(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });

  const showSnackbar = (
    message: string,
    severity: 'success' | 'error' = 'success'
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  // Fetch assets
  const {
    data: assetResult,
    isLoading: assetsLoading,
    isError: assetsError,
    error: assetsErrorMessage,
    refetch,
  } = useQuery({
    queryKey: [
      'assets',
      page,
      rowsPerPage,
      search,
      categoryFilter,
      statusFilter,
    ],
    queryFn: () =>
      assetService.getAssets({
        pageNumber: page + 1,
        pageSize: rowsPerPage,
        search: search.trim() || undefined,
        categoryId: categoryFilter || undefined,
        status: statusFilter === '' ? undefined : Number(statusFilter),
      }),
  });

  // Fetch categories
  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useQuery({
    queryKey: ['asset-categories'],
    queryFn: () => assetService.getCategories(),
  });

  // Create / Update mutation
  const saveMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string | null;
      data: CreateAssetRequest | UpdateAssetRequest;
    }) => {
      if (id) {
        await assetService.updateAsset(id, data as UpdateAssetRequest);
      } else {
        await assetService.createAsset(data as CreateAssetRequest);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      setFormOpen(false);
      setSelectedAsset(null);
      showSnackbar(
        selectedAsset
          ? 'Asset updated successfully.'
          : 'Asset created successfully.'
      );
    },
    onError: (error) => {
      showSnackbar(getErrorMessage(error), 'error');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => assetService.deleteAsset(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      setDeleteAsset(null);
      showSnackbar('Asset deleted successfully.');
    },
    onError: (error) => {
      showSnackbar(getErrorMessage(error), 'error');
    },
  });

  const assets = assetResult?.items ?? [];
  const totalCount = assetResult?.totalCount ?? 0;

  const handleOpenCreate = () => {
    setSelectedAsset(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (asset: Asset) => {
    setSelectedAsset(asset);
    setFormOpen(true);
  };

  const handleSave = (
    data: CreateAssetRequest | UpdateAssetRequest
  ) => {
    saveMutation.mutate({
      id: selectedAsset?.id ?? null,
      data,
    });
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    setPage(0);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(0);
  };

  const handleRowsPerPageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography
            sx={{
              fontSize: { xs: 23, sm: 28 },
              fontWeight: 700,
              color: 'text.primary',
            }}
          >
            Assets
          </Typography>

          <Typography
            sx={{
              fontSize: 14,
              color: 'text.secondary',
            }}
          >
            Manage and monitor your organization's assets.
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
            sx={{ minWidth: 105 }}
          >
            Refresh
          </Button>

          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleOpenCreate}
              sx={{ flex: { xs: 1, sm: 'initial' } }}
            >
              Add Asset
            </Button>
          )}
        </Box>
      </Box>

      {/* Total Assets */}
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
          Total Assets
        </Typography>

        <Typography
          sx={{
            fontSize: 28,
            fontWeight: 700,
            color: 'text.primary',
          }}
        >
          {assetsLoading ? '...' : totalCount}
        </Typography>
      </Paper>

      {/* Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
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
            placeholder="Search by name, asset tag or serial number..."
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

          <TextField
            select
            label="Category"
            value={categoryFilter}
            onChange={(event) => handleCategoryChange(event.target.value)}
            fullWidth
            size="small"
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Status"
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value)}
            fullWidth
            size="small"
          >
            <MenuItem value="">All Statuses</MenuItem>
            <MenuItem value="0">Available</MenuItem>
            <MenuItem value="1">Assigned</MenuItem>
            <MenuItem value="2">Under Maintenance</MenuItem>
            <MenuItem value="3">Retired</MenuItem>
          </TextField>
        </Box>
      </Paper>

      {/* Assets Table */}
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
            Asset List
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

        {assetsLoading || categoriesLoading ? (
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
        ) : assetsError ? (
          <Box sx={{ p: 3 }}>
            <Alert severity="error">
              {getErrorMessage(assetsErrorMessage)}
            </Alert>
          </Box>
        ) : assets.length === 0 ? (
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
                color: 'text.primary',
              }}
            >
              No assets found
            </Typography>

            <Typography
              sx={{
                fontSize: 14,
                color: 'text.secondary',
                textAlign: 'center',
              }}
            >
              Try changing your filters or add a new asset.
            </Typography>
          </Box>
        ) : (
          <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
            <Table sx={{ minWidth: 850 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'action.hover' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Asset</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Asset Tag</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Purchase Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Price</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  {isAdmin && (
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Actions
                    </TableCell>
                  )}
                </TableRow>
              </TableHead>

              <TableBody>
                {assets.map((asset) => (
                  <TableRow
                    key={asset.id}
                    hover
                    sx={{
                      '&:last-child td': { borderBottom: 0 },
                    }}
                  >
                    <TableCell>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.4,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: 'text.primary',
                          }}
                        >
                          {asset.name}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 12,
                            color: 'text.secondary',
                          }}
                        >
                          {asset.serialNumber || 'No serial number'}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'text.secondary',
                        }}
                      >
                        {asset.assetTag}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 13 }}>
                        {asset.categoryName || '-'}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 13 }}>
                        {formatDate(asset.purchaseDate)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      >
                        {formatPrice(asset.purchasePrice)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={getStatusLabel(asset.status)}
                        color={getStatusColor(asset.status)}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>

                    {isAdmin && (
                      <TableCell align="right">
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: 0.5,
                          }}
                        >
                          <Tooltip title="Edit asset">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenEdit(asset)}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete asset">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteAsset(asset)}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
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

      {/* Create / Edit Dialog */}
      <AssetFormDialog
        key={selectedAsset?.id ?? 'new-asset'}
        open={formOpen}
        asset={selectedAsset}
        categories={categories}
        loading={saveMutation.isPending}
        onClose={() => {
          setFormOpen(false);
          setSelectedAsset(null);
        }}
        onSave={handleSave}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteAsset)}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteAsset(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Delete Asset
        </DialogTitle>

        <DialogContent>
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
            Are you sure you want to delete{' '}
            <Box
              component="span"
              sx={{ fontWeight: 700, color: 'text.primary' }}
            >
              {deleteAsset?.name}
            </Box>
            ? This action cannot be undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            color="inherit"
            onClick={() => setDeleteAsset(null)}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (deleteAsset) {
                deleteMutation.mutate(deleteAsset.id);
              }
            }}
            disabled={deleteMutation.isPending}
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
        onClose={() => setSnackbar((previous) => ({
          ...previous,
          open: false,
        }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((previous) => ({
            ...previous,
            open: false,
          }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
