import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Login from "../../../auth/components/Login/Login";
import CourseDetailsView from "../../../../shared/courses/CourseDetailsView.jsx";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [signIn, setSignIn] = useState(false);

  return (
    <main style={{ background: "#f8fafc", minHeight: "70vh", paddingTop: 80 }}>
      <CourseDetailsView courseId={id} onBack={() => navigate("/marketplace")} onSignIn={() => setSignIn(true)} />
      {signIn && (
        <Login initialView="login" selectedRole="student" redirectTo={`/student/explore/${id}`} onClose={() => setSignIn(false)} />
      )}
    </main>
  );
}
