import { Mail, Phone, MapPin, Calendar, Building, GraduationCap, Shield, Clock, User, Briefcase, CheckCircle2 } from "lucide-react";
import StaffStatusBadge from "../StaffStatusBadge.jsx";
import { formatDate } from "./staffProfileFormatters.js";

export function PersonalPanel({ staff }) {
  return (
    <div className="profile-section-panel">
      <h3 className="profile-section-title">Personal Contact & Demographics</h3>
      <div className="detail-cards-grid">
        <div className="detail-card">
          <div className="detail-icon"><Mail size={16} /></div>
          <div>
            <span className="detail-label">Official Email</span>
            <strong className="detail-value">{staff.email}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><Phone size={16} /></div>
          <div>
            <span className="detail-label">Contact Phone</span>
            <strong className="detail-value">{staff.phone || "Not recorded"}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><Calendar size={16} /></div>
          <div>
            <span className="detail-label">Date of Birth</span>
            <strong className="detail-value">{formatDate(staff.dob)}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><User size={16} /></div>
          <div>
            <span className="detail-label">Gender</span>
            <strong className="detail-value">{staff.gender || "Prefer not to say"}</strong>
          </div>
        </div>
      </div>

      <div className="detail-card address-card full-width-card">
        <div className="detail-icon"><MapPin size={16} /></div>
        <div>
          <span className="detail-label">Residential / Office Address</span>
          <p className="detail-text">{staff.address || "KITS Campus Staff Quarters, Warangal, TS"}</p>
        </div>
      </div>
    </div>
  );
}

export function ProfessionalPanel({ staff }) {
  return (
    <div className="profile-section-panel">
      <h3 className="profile-section-title">Academic & Institutional Placement</h3>
      <div className="detail-cards-grid">
        <div className="detail-card">
          <div className="detail-icon"><Building size={16} /></div>
          <div>
            <span className="detail-label">Assigned Department</span>
            <strong className="detail-value">{staff.department} Engineering</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><Briefcase size={16} /></div>
          <div>
            <span className="detail-label">Official Designation</span>
            <strong className="detail-value">{staff.designation}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><GraduationCap size={16} /></div>
          <div>
            <span className="detail-label">Staff Category</span>
            <strong className="detail-value">{staff.category} Staff</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><User size={16} /></div>
          <div>
            <span className="detail-label">Reporting Manager</span>
            <strong className="detail-value">{staff.reportingManager || "Dean of Academics"}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><GraduationCap size={16} /></div>
          <div>
            <span className="detail-label">Highest Qualification</span>
            <strong className="detail-value">{staff.qualification || "M.Tech / Ph.D."}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><Clock size={16} /></div>
          <div>
            <span className="detail-label">Prior Experience</span>
            <strong className="detail-value">{staff.experience || "5+ Years"}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmploymentPanel({ staff }) {
  return (
    <div className="profile-section-panel">
      <h3 className="profile-section-title">Contract & Tenancy Terms</h3>
      <div className="detail-cards-grid">
        <div className="detail-card">
          <div className="detail-icon"><Briefcase size={16} /></div>
          <div>
            <span className="detail-label">Employment Type</span>
            <strong className="detail-value">{staff.employmentType}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><Calendar size={16} /></div>
          <div>
            <span className="detail-label">Date of Joining</span>
            <strong className="detail-value">{formatDate(staff.joiningDate)}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><Shield size={16} /></div>
          <div>
            <span className="detail-label">Institutional ID</span>
            <strong className="detail-value">{staff.staffId}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><CheckCircle2 size={16} /></div>
          <div>
            <span className="detail-label">Status</span>
            <StaffStatusBadge status={staff.status} />
          </div>
        </div>
      </div>
    </div>
  );
}
