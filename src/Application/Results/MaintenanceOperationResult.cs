namespace Application.Results;

public enum MaintenanceOperationResult
{
    Success,
    AssetNotFound,
    AssetUnavailable,
    MaintenanceNotFound,
    AlreadyCompleted,
    AssetNotUnderMaintenance
}