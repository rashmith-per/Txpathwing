import React, { useMemo, useState } from "react";
import "./Courses.css";
import { BookOpen, Plus, Search } from "lucide-react";
import { INITIAL_FORM } from "./coursesData";
import { coursesApi } from "../catalogData";
import { CourseCardGrid } from "./components/CourseCardGrid";
import { CourseTableView } from "./components/CourseTableView";
import { CourseDetailView } from "./components/CourseDetailView";
import { CourseModal } from "./components/CourseModal";
import { CoursesToolbar } from "./components/CoursesToolbar";
import { CourseDeleteModal } from "./components/CourseDeleteModal";

export function Courses({
  courses,
  setCourses,
  instructors,
  selectedCourse,
  setSelectedCourse,
  setNotice
}) {
  const [search, setSearch] = useState("");
  const [selectedOrg, setSelectedOrg] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [courseToDelete, setCourseToDelete] = useState(null);

  const organizations = useMemo(() => {
    return Array.from(new Set(courses.map((c) => c.organization).filter(Boolean)));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses
      .filter((course) => {
        const query = search.trim().toLowerCase();
        const matchesSearch =
          !query ||
          course.title.toLowerCase().includes(query) ||
          course.instructor.toLowerCase().includes(query) ||
          course.category.toLowerCase().includes(query) ||
          course.organization.toLowerCase().includes(query);

        const matchesOrg = selectedOrg === "all" || course.organization === selectedOrg;
        const matchesStatus =
          selectedStatus === "all" ||
          (course.status && course.status.toLowerCase() === selectedStatus.toLowerCase());

        return matchesSearch && matchesOrg && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "title") return a.title.localeCompare(b.title);
        return 0; // the server already sends newest first
      });
  }, [courses, search, selectedOrg, selectedStatus, sortBy]);

  function openAddModal() {
    setModalMode("add");
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  }

  function openEditModal(course) {
    setModalMode("edit");
    setFormData({ ...INITIAL_FORM, ...course });
    setIsModalOpen(true);
  }

  function replaceCourse(saved) {
    setCourses((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
    if (selectedCourse?.id === saved.id) setSelectedCourse(saved);
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    try {
      if (modalMode === "add") {
        const saved = await coursesApi.create(formData);
        setCourses((prev) => [saved, ...prev]);
        setNotice(`Course "${saved.title}" has been added.`);
      } else {
        replaceCourse(await coursesApi.update(formData.id, formData));
        setNotice(`Course "${formData.title}" updated.`);
      }
      setIsModalOpen(false);
    } catch (error) {
      setNotice(`Could not save the course. ${error.message}`);
    }
  }

  async function handleConfirmDelete() {
    if (!courseToDelete) return;
    const { id, title } = courseToDelete;
    try {
      await coursesApi.remove(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      if (selectedCourse?.id === id) setSelectedCourse(null);
      setNotice(`Course "${title}" deleted.`);
    } catch (error) {
      setNotice(`Could not delete the course. ${error.message}`);
    }
    setCourseToDelete(null);
  }

  async function handleSetStatus(courseId, status) {
    try {
      replaceCourse(await coursesApi.update(courseId, { status }));
      setNotice(`Course is now ${status.toLowerCase()}.`);
    } catch (error) {
      setNotice(`Could not update the course. ${error.message}`);
    }
  }

  if (selectedCourse) {
    return (
      <div className="adm-detail-container">
        <CourseDetailView
          course={selectedCourse}
          onBack={() => setSelectedCourse(null)}
          onEdit={openEditModal}
          onDelete={setCourseToDelete}
          onPublish={(id) => handleSetStatus(id, "Published")}
          onUnpublish={(id) => handleSetStatus(id, "Upcoming")}
        />
        <CourseDeleteModal
          course={courseToDelete}
          onCancel={() => setCourseToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
        {isModalOpen && (
          <CourseModal
            mode={modalMode}
            formData={formData}
            setFormData={setFormData}
            instructors={instructors}
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleFormSubmit}
          />
        )}
      </div>
    );
  }

  return (
    <div className="adm-courses-page">
      <CoursesToolbar
        search={search}
        setSearch={setSearch}
        selectedOrg={selectedOrg}
        setSelectedOrg={setSelectedOrg}
        organizations={organizations}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        sortBy={sortBy}
        setSortBy={setSortBy}
        viewMode={viewMode}
        setViewMode={setViewMode}
        openAddModal={openAddModal}
      />

      {courses.length === 0 ? (
        <div className="adm-empty-box">
          <div className="adm-empty-icon-bubble">
            <BookOpen size={32} className="adm-empty-icon" />
          </div>
          <h3>No courses added yet</h3>
          <p>Click the "Add Course" button to create and display your course card.</p>
          <div className="adm-empty-actions-row">
            <button className="adm-add-course-btn" onClick={openAddModal}>
              <Plus size={16} />
              <span>Add Course</span>
            </button>
          </div>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="adm-empty-box">
          <Search size={36} className="adm-empty-icon" />
          <h3>No matching courses found</h3>
          <p>No courses matched your current search or filter criteria.</p>
          <button
            className="adm-reset-btn"
            onClick={() => {
              setSearch("");
              setSelectedOrg("all");
              setSelectedStatus("all");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <CourseCardGrid
          courses={filteredCourses}
          onSelect={setSelectedCourse}
          onSelectCourse={setSelectedCourse}
          onEdit={openEditModal}
          onEditCourse={openEditModal}
          onDelete={setCourseToDelete}
          onDeleteCourse={setCourseToDelete}
        />
      ) : (
        <CourseTableView
          courses={filteredCourses}
          onSelect={setSelectedCourse}
          onSelectCourse={setSelectedCourse}
          onEdit={openEditModal}
          onEditCourse={openEditModal}
          onDelete={setCourseToDelete}
          onDeleteCourse={setCourseToDelete}
        />
      )}

      <CourseDeleteModal
        course={courseToDelete}
        onCancel={() => setCourseToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {isModalOpen && (
        <CourseModal
          mode={modalMode}
          formData={formData}
          setFormData={setFormData}
          instructors={instructors}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleFormSubmit}
        />
      )}
    </div>
  );
}
