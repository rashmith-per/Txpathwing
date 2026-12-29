import { BookOpen } from "lucide-react";
import "./Overview.css";

export function Overview({ instructorProfile }) {
  return (
    <div className="overview-container">
      <header className="overview-hero">
        <div className="overview-hero-content">
          <div className="breadcrumb-nav">
            <span>TX Pathwing</span>
            <span className="separator">/</span>
            <span>Instructor</span>
            <span className="separator">/</span>
            <strong className="current">Dashboard</strong>
          </div>
          <h1 className="overview-title">Welcome, {instructorProfile.name}</h1>
        </div>
      </header>
      <div className="card inst-empty-module">
        <BookOpen size={32} />
        <p>Your dashboard will fill in once courses are assigned to you.</p>
      </div>
    </div>
  );
}
