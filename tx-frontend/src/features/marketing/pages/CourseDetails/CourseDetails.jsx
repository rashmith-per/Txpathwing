import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import CourseDetailsView from "../../../../shared/courses/CourseDetailsView.jsx";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <main style={{ background: "#f8fafc", minHeight: "70vh", paddingTop: 80 }}>
      <CourseDetailsView courseId={id} onBack={() => navigate("/marketplace")} />
    </main>
  );
}
