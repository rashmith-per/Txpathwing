import { useState } from "react";
import { INITIAL_PROGRAMS, INITIAL_ENROLLMENTS } from "../learningsData.js";
import { downloadCsv } from "../../utils.js";

/** Lists, filters, dialog selection and actions behind the Learning page. */
export function useLearningsState({ search, showMessage }) {
  const [activeTab, setActiveTab] = useState("programs"); // "programs" | "enrollments"
  const [programsList, setProgramsList] = useState(() => INITIAL_PROGRAMS);
  const [enrollmentsList, setEnrollmentsList] = useState(() => INITIAL_ENROLLMENTS);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [batchFilter, setBatchFilter] = useState("All batches");
  const [programFilter, setProgramFilter] = useState("All programs");
  const [localSearch, setLocalSearch] = useState("");

  // Modals
  const [isAddProgramOpen, setIsAddProgramOpen] = useState(false);
  const [selectedProgramForEdit, setSelectedProgramForEdit] = useState(null);
  const [selectedProgramForDetails, setSelectedProgramForDetails] = useState(null);
  const [selectedProgramForDelete, setSelectedProgramForDelete] = useState(null);
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [selectedEnrollmentForProgress, setSelectedEnrollmentForProgress] = useState(null);

  const effectiveSearch = (localSearch || search).trim().toLowerCase();

  // Clear the filters
  const handleReset = () => {
    setCategoryFilter("All categories");
    setStatusFilter("All statuses");
    setBatchFilter("All batches");
    setProgramFilter("All programs");
    setLocalSearch("");
  };

  // Add program (in-memory)
  const handleAddProgram = (newProgram) => {
    setProgramsList((prev) => [newProgram, ...prev]);
  };

  // Edit program (in-memory)
  const handleEditProgram = (updatedProgram) => {
    setProgramsList((prev) =>
      prev.map((p) => (p.id === updatedProgram.id ? updatedProgram : p))
    );
  };

  // Delete program (in-memory)
  const handleDeleteProgram = (programId) => {
    setProgramsList((prev) => prev.filter((p) => p.id !== programId));
    setEnrollmentsList((prev) => prev.filter((enr) => enr.programId !== programId));
  };

  // Status toggle handler
  const handleToggleStatus = (programId) => {
    setProgramsList((prev) =>
      prev.map((p) => {
        if (p.id !== programId) return p;
        const current = p.status || p.state || "Active";
        const nextStatus = current === "Active" ? "Draft" : "Active";
        if (showMessage) showMessage(`Program "${p.name || p.title}" is now ${nextStatus}.`);
        return {
          ...p,
          state: nextStatus,
          status: nextStatus
        };
      })
    );
  };

  // Enroll learner (in-memory)
  const handleEnrollLearner = (newEnrollment) => {
    setEnrollmentsList((prev) => [newEnrollment, ...prev]);
    // increment learner count on matching program
    setProgramsList((prev) =>
      prev.map((p) =>
        p.id === newEnrollment.programId
          ? { ...p, learners: (p.learners || 0) + 1 }
          : p
      )
    );
  };

  // Filtered Programs
  const filteredPrograms = programsList.filter((p) => {
    const nameMatch = (p.name || p.title || "").toLowerCase().includes(effectiveSearch);
    const codeMatch = (p.code || "").toLowerCase().includes(effectiveSearch);
    const instrMatch = (p.instructor || "").toLowerCase().includes(effectiveSearch);
    const matchesSearch = !effectiveSearch || nameMatch || codeMatch || instrMatch;

    const matchesCategory = categoryFilter === "All categories" || p.category === categoryFilter;
    const matchesStatus = statusFilter === "All statuses" || (p.status || p.state) === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Filtered Enrollments
  const filteredEnrollments = enrollmentsList.filter((enr) => {
    const nameMatch = (enr.learnerName || "").toLowerCase().includes(effectiveSearch);
    const emailMatch = (enr.learnerEmail || "").toLowerCase().includes(effectiveSearch);
    const progMatch = (enr.programTitle || "").toLowerCase().includes(effectiveSearch);
    const matchesSearch = !effectiveSearch || nameMatch || emailMatch || progMatch;

    const matchesBatch = batchFilter === "All batches" || enr.batch === batchFilter;
    const matchesProgram = programFilter === "All programs" || enr.programId === programFilter;

    return matchesSearch && matchesBatch && matchesProgram;
  });

  // Export catalogue to CSV
  const handleExportCatalogue = () => {
    if (!programsList.length) {
      if (showMessage) showMessage("No courses available to export.");
      return;
    }

    const headers = ["Code", "Program Name", "Category", "Department", "Duration", "Instructor", "Status", "Enrolled Learners", "Avg Completion"];
    const rows = programsList.map((p) => [
      p.code,
      p.name || p.title,
      p.category,
      p.department,
      p.duration,
      p.instructor,
      p.status || p.state,
      p.learners || 0,
      `${p.completion || 0}%`
    ]);

    downloadCsv(`learning-catalogue-${new Date().toISOString().split("T")[0]}.csv`, [headers, ...rows]);
    if (showMessage) showMessage("Course catalogue downloaded.");
  };

  const activeProgramsCount = programsList.filter((p) => (p.status || p.state) === "Active").length;
  const totalLearnersCount = programsList.reduce((acc, p) => acc + (p.learners || 0), 0);
  const completedProgramsCount = programsList.filter((p) => (p.completion || 0) >= 100).length;
  const inProgressProgramsCount = programsList.filter((p) => (p.completion || 0) > 0 && (p.completion || 0) < 100).length;

  const summaryItems = [
    { value: programsList.length.toString(), label: "Learning programs" },
    { value: activeProgramsCount.toString(), label: "Active programs" },
    { value: totalLearnersCount.toLocaleString(), label: "Enrolled learners" },
    { value: completedProgramsCount.toString(), label: "Completed programs" },
    { value: inProgressProgramsCount.toString(), label: "In-progress programs" }
  ];

  return {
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
  };
}
