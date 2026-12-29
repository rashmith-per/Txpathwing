import { useEffect, useState } from "react";
import { ArrowRight, FileUp, Users, TrendingUp, Award, BriefcaseBusiness } from "lucide-react";
import PageHeading from "../Layout/PageHeading.jsx";
import EventRow from "../Events/EventRow.jsx";
import { departments } from "./overviewData.js";
import { initialEvents } from "../Events/eventsData.js";
import { navigation } from "../sidebarData.js";
import { matchesSearch } from "../utils.js";
import { learnerApi } from "../Learners/services/learnerApi.js";
import { learningApi } from "../Learnings/services/learningApi.js";
import { useAuth } from "../../../shared/authContext.jsx";
import "./Overview.css";

export default function Overview({ search, onNavigate, onSelectEvent }) {
  const { profile } = useAuth();
  const [learnerStats, setLearnerStats] = useState({});
  const [learningStats, setLearningStats] = useState({});

  useEffect(() => {
    let isCurrent = true;

    const fetchStats = () =>
      Promise.all([learnerApi.getStatistics(), learningApi.getStatistics()])
        .then(([learners, programmes]) => {
          if (!isCurrent) return;
          setLearnerStats(learners);
          setLearningStats(programmes);
        })
        .catch(() => {});

    fetchStats();
    window.addEventListener("institution_learning_updated", fetchStats);
    window.addEventListener("institution_learners_updated", fetchStats);

    return () => {
      isCurrent = false;
      window.removeEventListener("institution_learning_updated", fetchStats);
      window.removeEventListener("institution_learners_updated", fetchStats);
    };
  }, []);

  const visibleEvents = initialEvents.filter((event) => matchesSearch(event, search));
  const totalLearners = learnerStats.total || 0;

  const dynamicMetrics = [
    { label: "ENROLLED LEARNERS", value: totalLearners.toLocaleString(), note: `${learnerStats.activeThisTerm || 0} active this term`, page: "Learners", icon: Users, tone: "blue" },
    { label: "PROGRAMME COMPLETION", value: `${learnerStats.averageProgress || 0}%`, note: "Average learner progress", page: "Programmes", icon: TrendingUp, tone: "green" },
    { label: "PLACEMENT-READY", value: String(learnerStats.placementReady || 0), note: "Interview eligible", page: "Learners", icon: BriefcaseBusiness, tone: "teal" },
    { label: "ACTIVE PROGRAMMES", value: String(learningStats.activePrograms || 0), note: `${learningStats.totalPrograms || 0} pathways total`, page: "Learning", icon: Award, tone: "amber" }
  ];

  return (
    <>
      <PageHeading
        eyebrow="ORGANIZATION OVERVIEW"
        title={profile?.entity_name || "Your organization"}
        description={`${totalLearners.toLocaleString()} enrolled ${totalLearners === 1 ? "learner" : "learners"}`}
      >
        <button className="primary-action" type="button" onClick={() => onNavigate("Learners")}>
          <FileUp size={16} />Learners Directory
        </button>
      </PageHeading>

      <div className="metric-grid">
        {dynamicMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <button
              className="metric-card metric-card-button"
              type="button"
              key={metric.label}
              onClick={() => onNavigate(metric.page)}
            >
              <div className="metric-card-top">
                <div className="metric-label">{metric.label}</div>
                <span className={`metric-icon metric-icon-${metric.tone}`}><Icon size={17} /></span>
              </div>
              <strong className="metric-value">{metric.value}</strong>
              <div className="metric-note">
                {metric.note}
                <ArrowRight size={13} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="dashboard-panels">
        <section className="panel completion-panel">
          <header className="panel-header">
            <h2>Completion by department</h2>
            <span>Current term</span>
          </header>
          <div className="department-chart" role="img" aria-label="Programme completion by department">
            {!departments.length && <p className="empty-events">No completion data yet.</p>}
            {departments.map((department) => (
              <div className="department-row" key={department.name}>
                <span className="department-name">{department.name}</span>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${department.completion}%` }} />
                </div>
                <strong>{department.completion}%</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel calendar-panel">
          <header className="panel-header">
            <h2>Programme calendar</h2>
            <button className="text-action" type="button" onClick={() => onNavigate("Events")}>
              All events <ArrowRight size={14} />
            </button>
          </header>
          <div className="event-list">
            {visibleEvents.length
              ? visibleEvents.map((event) => <EventRow key={event.title} event={event} onSelect={onSelectEvent} />)
              : <p className="empty-events">{search ? "No matching events." : "No events yet."}</p>}
          </div>
        </section>
      </div>

      <section className="panel overview-shortcuts">
        <header className="panel-header">
          <h2>Organization workspace</h2>
          <span>Quick access</span>
        </header>
        <div className="shortcut-grid">
          {navigation.slice(1).map((item) => {
            const Icon = item.icon;
            return (
              <button type="button" className="shortcut-item" key={item.label} onClick={() => onNavigate(item.label)}>
                <Icon size={18} /><span>{item.label}</span><ArrowRight size={14} />
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
