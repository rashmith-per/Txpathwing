import { ArrowDownToLine, Plus, UserPlus } from "lucide-react";
import PageHeading from "../Layout/PageHeading.jsx";
import SummaryStrip from "../Layout/SummaryStrip.jsx";
import { useLearningsState } from "./hooks/useLearningsState.js";
import ProgramGridSection from "./components/ProgramGridSection.jsx";
import EnrollmentTableSection from "./components/EnrollmentTableSection.jsx";

// Modals
import AddProgramModal from "./components/AddProgramModal.jsx";
import EditProgramModal from "./components/EditProgramModal.jsx";
import ProgramDetailsModal from "./components/ProgramDetailsModal.jsx";
import ProgramDeleteModal from "./components/ProgramDeleteModal.jsx";
import EnrollLearnerModal from "./components/EnrollLearnerModal.jsx";
import TopicProgressModal from "./components/TopicProgressModal.jsx";

import "./Learnings.css";

export default function Learnings({ search = "", showMessage }) {
  const {
    activeTab,
    setActiveTab,
    programsList,
    setProgramsList,
    enrollmentsList,
    setEnrollmentsList,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    batchFilter,
    setBatchFilter,
    programFilter,
    setProgramFilter,
    localSearch,
    setLocalSearch,
    isAddProgramOpen,
    setIsAddProgramOpen,
    selectedProgramForEdit,
    setSelectedProgramForEdit,
    selectedProgramForDetails,
    setSelectedProgramForDetails,
    selectedProgramForDelete,
    setSelectedProgramForDelete,
    isEnrollOpen,
    setIsEnrollOpen,
    selectedEnrollmentForProgress,
    setSelectedEnrollmentForProgress,
    handleReset,
    handleAddProgram,
    handleEditProgram,
    handleDeleteProgram,
    handleToggleStatus,
    handleEnrollLearner,
    filteredPrograms,
    filteredEnrollments,
    handleExportCatalogue,
    summaryItems,
  } = useLearningsState({ search, showMessage });

  return (
    <>
      <PageHeading
        eyebrow="ACADEMICS · LEARNING MANAGEMENT"
        title="Learning"
        description="Deliver structured learning programs, curriculum modules, and monitor verified completion outcomes."
      >
        <div className="learner-toolbar-actions">
          <button
            className="secondary-action"
            type="button"
            onClick={handleExportCatalogue}
          >
            <ArrowDownToLine size={15} /> Export Catalogue
          </button>
          <button
            className="secondary-action"
            type="button"
            onClick={() => setIsEnrollOpen(true)}
          >
            <UserPlus size={15} /> Enroll Learner
          </button>
          <button
            className="primary-action"
            type="button"
            onClick={() => setIsAddProgramOpen(true)}
          >
            <Plus size={16} /> Add Program
          </button>
        </div>
      </PageHeading>

      <SummaryStrip items={summaryItems} />

      {/* Tabs navigation */}
      <div className="profile-tabs-nav" style={{ marginBottom: "18px", borderBottom: "1px solid var(--line)" }}>
        <button
          type="button"
          className={`profile-tab-btn ${activeTab === "programs" ? "profile-tab-active" : ""}`}
          onClick={() => setActiveTab("programs")}
        >
          Programs & Curriculum ({programsList.length})
        </button>
        <button
          type="button"
          className={`profile-tab-btn ${activeTab === "enrollments" ? "profile-tab-active" : ""}`}
          onClick={() => setActiveTab("enrollments")}
        >
          Learner Enrollments & Progress ({enrollmentsList.length})
        </button>
      </div>

      {activeTab === "programs" && (
        <ProgramGridSection
          filteredPrograms={filteredPrograms}
          localSearch={localSearch}
          setLocalSearch={setLocalSearch}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          handleReset={handleReset}
          handleToggleStatus={handleToggleStatus}
          setSelectedProgramForDetails={setSelectedProgramForDetails}
          setSelectedProgramForEdit={setSelectedProgramForEdit}
          setSelectedProgramForDelete={setSelectedProgramForDelete}
        />
      )}

      {activeTab === "enrollments" && (
        <EnrollmentTableSection
          programsList={programsList}
          filteredEnrollments={filteredEnrollments}
          programFilter={programFilter}
          setProgramFilter={setProgramFilter}
          batchFilter={batchFilter}
          setBatchFilter={setBatchFilter}
          handleReset={handleReset}
          setSelectedEnrollmentForProgress={setSelectedEnrollmentForProgress}
        />
      )}

      {/* Add Program Modal */}
      <AddProgramModal
        isOpen={isAddProgramOpen}
        onClose={() => setIsAddProgramOpen(false)}
        onSuccess={handleAddProgram}
        showMessage={showMessage}
      />

      {/* Edit Program Modal */}
      <EditProgramModal
        key={selectedProgramForEdit?.id}
        isOpen={Boolean(selectedProgramForEdit)}
        program={selectedProgramForEdit}
        onClose={() => setSelectedProgramForEdit(null)}
        onSuccess={handleEditProgram}
        showMessage={showMessage}
      />

      {/* Program Curriculum Details Modal */}
      <ProgramDetailsModal
        key={selectedProgramForDetails?.id}
        isOpen={Boolean(selectedProgramForDetails)}
        program={selectedProgramForDetails}
        onClose={() => setSelectedProgramForDetails(null)}
        onRefresh={() => {
          // re-trigger local render by shallow copy
          setProgramsList((prev) => [...prev]);
        }}
        showMessage={showMessage}
      />

      {/* Program Delete Modal */}
      <ProgramDeleteModal
        key={selectedProgramForDelete?.id}
        isOpen={Boolean(selectedProgramForDelete)}
        program={selectedProgramForDelete}
        onClose={() => setSelectedProgramForDelete(null)}
        onSuccess={handleDeleteProgram}
        showMessage={showMessage}
      />

      {/* Enroll Learner Modal */}
      <EnrollLearnerModal
        isOpen={isEnrollOpen}
        programs={programsList}
        onClose={() => setIsEnrollOpen(false)}
        onSuccess={handleEnrollLearner}
        showMessage={showMessage}
      />

      {/* Topic Progress Checklist Modal */}
      <TopicProgressModal
        key={selectedEnrollmentForProgress?.id}
        isOpen={Boolean(selectedEnrollmentForProgress)}
        enrollment={selectedEnrollmentForProgress}
        onClose={() => setSelectedEnrollmentForProgress(null)}
        onRefresh={() => {
          // re-trigger local render by shallow copy
          setEnrollmentsList((prev) => [...prev]);
        }}
        showMessage={showMessage}
      />
    </>
  );
}
