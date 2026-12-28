import { Mail, Shield, User, CheckCircle2, AlertCircle } from "lucide-react";
import { formatTimestamp } from "./staffProfileFormatters.js";

export function AccountPanel({ staff, roleDef }) {
  return (
    <div className="profile-section-panel">
      <h3 className="profile-section-title">System Role & Access Privileges</h3>
      <div className="role-summary-box">
        <div className="role-summary-badge">
          <Shield size={20} />
          <div>
            <strong>{roleDef.name}</strong>
            <span className="role-id-code">{staff.role}</span>
          </div>
        </div>
        <p className="role-summary-desc">{roleDef.description}</p>
      </div>

      <div className="account-details-grid">
        <div className="detail-card">
          <div className="detail-icon"><User size={16} /></div>
          <div>
            <span className="detail-label">System Username</span>
            <strong className="detail-value">{staff.username || staff.email.split("@")[0]}</strong>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-icon"><Mail size={16} /></div>
          <div>
            <span className="detail-label">Primary Login Email</span>
            <strong className="detail-value">{staff.email}</strong>
          </div>
        </div>
      </div>

      <div className="permissions-granted-box">
        <h4>Authorized Capabilities</h4>
        <div className="permissions-pills-wrap">
          {(staff.permissions || roleDef.permissions || []).map((perm) => (
            <span key={perm} className="permission-pill">
              <CheckCircle2 size={12} />
              <code>{perm}</code>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ActivityPanel({ staff }) {
  return (
    <div className="profile-section-panel">
      <h3 className="profile-section-title">Audit Log & Event Timeline</h3>
      {(!staff.activityLogs || staff.activityLogs.length === 0) ? (
        <div className="empty-logs-box">
          <AlertCircle size={20} />
          <span>No recorded historical activity logs for this profile.</span>
        </div>
      ) : (
        <div className="activity-timeline">
          {staff.activityLogs.map((log) => (
            <div key={log.id} className="timeline-item">
              <div className="timeline-marker" />
              <div className="timeline-content">
                <div className="timeline-header">
                  <span className="log-action-tag">{log.action}</span>
                  <span className="log-time">{formatTimestamp(log.timestamp)}</span>
                </div>
                <p className="log-details">{log.details}</p>
                <span className="log-actor">
                  Logged by: <strong>{log.actorName}</strong> ({log.actorEmail || "System"})
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
