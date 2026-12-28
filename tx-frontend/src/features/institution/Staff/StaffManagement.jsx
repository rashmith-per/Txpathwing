import { UserPlus, RefreshCw } from "lucide-react";
import PageHeading from "../Layout/PageHeading.jsx";
import StaffOverview from "./components/StaffOverview.jsx";
import StaffDirectory from "./components/StaffDirectory.jsx";
import AddStaffModal from "./components/AddStaffModal.jsx";
import EditStaffModal from "./components/EditStaffModal.jsx";
import StaffProfileModal from "./components/StaffProfileModal.jsx";
import StaffStatusModal from "./components/StaffStatusModal.jsx";
import StaffDeleteModal from "./components/StaffDeleteModal.jsx";
import StaffRoleSwitcher from "./components/StaffRoleSwitcher.jsx";
import { useStaffManagement } from "./hooks/useStaffManagement.js";
import "./Staff.css";

export default function StaffManagement({ search: globalSearch = "", showMessage }) {
  const {
    activeRole,
    stats,
    filters,
    effectiveSearch,
    sortField,
    sortDirection,
    paginatedStaff,
    paginationMeta,
    setPagination,
    isAddOpen,
    setIsAddOpen,
    editStaff,
    setEditStaff,
    viewStaff,
    setViewStaff,
    statusStaff,
    setStatusStaff,
    deleteStaff,
    setDeleteStaff,
    handleFilterChange,
    handleResetFilters,
    handleCardFilterClick,
    handleSort,
    handleRoleSelect,
    handleSaveNewStaff,
    handleSaveEditStaff,
    handleConfirmStatusChange,
    handleConfirmDelete,
    handleExportCsv,
    handleResetToDefaults,
    canAddStaff,
    canEditStaff,
  } = useStaffManagement({ globalSearch, showMessage });

  return (
    <div className="staff-management-page">
      {/* Page Heading with Action Buttons */}
      <PageHeading
        eyebrow="PEOPLE · WORKFORCE"
        title="Staff Management"
        description="Oversee faculty directories, department assignments, employment status, and access roles."
      >
        <button
          type="button"
          className="secondary-action"
          onClick={handleResetToDefaults}
          title="Reset staff records"
        >
          <RefreshCw size={15} />
          <span>Reset Sample Data</span>
        </button>

        {canAddStaff && (
          <button
            type="button"
            className="primary-action"
            onClick={() => setIsAddOpen(true)}
            title="Enroll a new staff member"
          >
            <UserPlus size={16} />
            <span>Add New Staff</span>
          </button>
        )}
      </PageHeading>

      {/* Role Switcher for Testing/Demonstrating RBAC */}
      <StaffRoleSwitcher
        activeRole={activeRole}
        onRoleSelect={handleRoleSelect}
      />

      {/* Dynamic Summary Cards */}
      <StaffOverview
        stats={stats}
        activeFilter={filters}
        onCardFilterClick={handleCardFilterClick}
      />

      {/* Main Staff Directory Table & Toolbar */}
      <StaffDirectory
        staffList={paginatedStaff}
        loading={false}
        error={null}
        pagination={paginationMeta}
        filters={{ ...filters, search: effectiveSearch }}
        sortField={sortField}
        sortDirection={sortDirection}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        onSort={handleSort}
        onPageChange={(p) => setPagination((prev) => ({ ...prev, page: p }))}
        onLimitChange={(lim) => setPagination((prev) => ({ ...prev, limit: lim, page: 1 }))}
        onView={(staff) => setViewStaff(staff)}
        onEdit={(staff) => setEditStaff(staff)}
        onStatusChange={(staff) => setStatusStaff(staff)}
        onDelete={(staff) => setDeleteStaff(staff)}
        onExportCsv={handleExportCsv}
        onRetry={handleResetToDefaults}
        currentUserRole={activeRole}
      />

      {/* Modals */}
      <AddStaffModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSave={handleSaveNewStaff}
      />

      <EditStaffModal
        key={editStaff?.id}
        isOpen={Boolean(editStaff)}
        staff={editStaff}
        onClose={() => setEditStaff(null)}
        onSave={handleSaveEditStaff}
      />

      <StaffProfileModal
        key={viewStaff?.id}
        isOpen={Boolean(viewStaff)}
        staff={viewStaff}
        onClose={() => setViewStaff(null)}
        onEdit={(staff) => setEditStaff(staff)}
        canEdit={canEditStaff()}
      />

      <StaffStatusModal
        key={statusStaff?.id}
        isOpen={Boolean(statusStaff)}
        staff={statusStaff}
        onClose={() => setStatusStaff(null)}
        onConfirm={handleConfirmStatusChange}
      />

      <StaffDeleteModal
        key={deleteStaff?.id}
        isOpen={Boolean(deleteStaff)}
        staff={deleteStaff}
        onClose={() => setDeleteStaff(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
