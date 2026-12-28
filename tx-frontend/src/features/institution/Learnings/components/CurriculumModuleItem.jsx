import { X, Plus, Trash2, Edit2, Clock, CheckCircle2, ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import { TOPIC_TYPES } from "../learningsData.js";

const TOPIC_TYPE_CLASS = { Video: "type-video", Lab: "type-lab", Quiz: "type-quiz" };

export default function CurriculumModuleItem({ mod, index, editor }) {
  const {
    collapsedModules,
    addingTopicForModule,
    setAddingTopicForModule,
    topicTitle,
    setTopicTitle,
    topicType,
    setTopicType,
    topicDuration,
    setTopicDuration,
    editingModuleId,
    setEditingModuleId,
    editModuleTitle,
    setEditModuleTitle,
    toggleModule,
    handleUpdateModule,
    handleDeleteModule,
    handleAddTopic,
    handleDeleteTopic,
    handleReorderTopic,
  } = editor;
  const isCollapsed = Boolean(collapsedModules[mod.id]);
  const topicCount = mod.topics?.length || 0;

  return (
    <div className="curriculum-module-box">
      <div className="curriculum-module-header" style={{ cursor: "pointer" }} onClick={() => toggleModule(mod.id)}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, minWidth: 0 }}>
          <button
            type="button"
            className="icon-button"
            style={{ width: "24px", height: "24px", minWidth: "24px" }}
            aria-label={isCollapsed ? "Expand module" : "Collapse module"}
            onClick={(e) => {
              e.stopPropagation();
              toggleModule(mod.id);
            }}
          >
            {isCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
          </button>

          <div className="module-title-area" style={{ flex: 1, minWidth: 0 }}>
            {editingModuleId === mod.id ? (
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }} onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  value={editModuleTitle}
                  onChange={(e) => setEditModuleTitle(e.target.value)}
                  style={{ height: "28px", fontSize: "12px", minWidth: "220px" }}
                />
                <button type="button" className="primary-action" style={{ padding: "0 8px", height: "28px" }} onClick={() => handleUpdateModule(mod.id)}>
                  <CheckCircle2 size={13} />
                </button>
                <button type="button" className="secondary-action" style={{ padding: "0 8px", height: "28px" }} onClick={() => setEditingModuleId(null)}>
                  <X size={13} />
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <h3 style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "var(--ink)" }}>
                  Module {index + 1}: {mod.title}
                </h3>
                <span style={{ fontSize: "10.5px", padding: "1px 7px", borderRadius: "10px", background: "var(--surface)", border: "1px solid var(--line)", color: "var(--muted)" }}>
                  {topicCount} {topicCount === 1 ? "topic" : "topics"}
                </span>
                {mod.description && (
                  <p style={{ width: "100%", margin: "2px 0 0", fontSize: "11px", color: "var(--muted)" }}>
                    {mod.description}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "6px" }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="learner-action-btn"
            title="Add Topic"
            onClick={() => {
              if (isCollapsed) toggleModule(mod.id);
              setAddingTopicForModule(addingTopicForModule === mod.id ? null : mod.id);
            }}
          >
            <Plus size={14} />
          </button>
          <button
            type="button"
            className="learner-action-btn"
            title="Edit Module"
            onClick={() => {
              setEditingModuleId(mod.id);
              setEditModuleTitle(mod.title);
            }}
          >
            <Edit2 size={13} />
          </button>
          <button
            type="button"
            className="learner-action-btn btn-delete"
            title="Delete Module"
            onClick={() => handleDeleteModule(mod.id)}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Collapsible Content */}
      {!isCollapsed && (
        <>
          {/* Add Topic Inline Form */}
          {addingTopicForModule === mod.id && (
            <div style={{ padding: "10px 16px", background: "#f1f5f9", borderBottom: "1px solid var(--line)" }}>
              <div style={{ fontWeight: 650, fontSize: "11px", marginBottom: "6px" }}>Add Topic to Module {index + 1}</div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <input
                  type="text"
                  placeholder="Topic Title (e.g. React Hooks)"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  style={{ flex: "1 1 200px", height: "30px", fontSize: "11px" }}
                />
                <select
                  value={topicType}
                  onChange={(e) => setTopicType(e.target.value)}
                  style={{ height: "30px", fontSize: "11px" }}
                >
                  {TOPIC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input
                  type="number"
                  placeholder="Mins"
                  value={topicDuration}
                  onChange={(e) => setTopicDuration(e.target.value)}
                  style={{ width: "60px", height: "30px", fontSize: "11px" }}
                />
                <button type="button" className="primary-action" style={{ height: "30px" }} onClick={() => handleAddTopic(mod.id)}>
                  Add Topic
                </button>
                <button type="button" className="secondary-action" style={{ height: "30px" }} onClick={() => setAddingTopicForModule(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Topic List */}
          <div className="curriculum-topic-list">
            {(!mod.topics || mod.topics.length === 0) && (
              <p style={{ margin: "6px 0", fontSize: "11px", color: "var(--muted)", fontStyle: "italic" }}>
                No topics added yet. Click + above to add learning topics.
              </p>
            )}
            {mod.topics?.map((topic, tIndex) => (
              <div className="curriculum-topic-row" key={topic.id}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "11px", color: "var(--muted)", width: "16px", textAlign: "right" }}>{tIndex + 1}.</span>
                  <strong style={{ fontSize: "12px", color: "var(--ink)" }}>{topic.title}</strong>
                </div>
                <div className="topic-meta-strip">
                  <span className={`topic-type-tag ${TOPIC_TYPE_CLASS[topic.type] || "type-reading"}`}>{topic.type}</span>
                  <span style={{ fontSize: "11px", color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Clock size={11} /> {topic.durationMinutes}m
                  </span>

                  {/* Reordering topic arrows */}
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "2px" }}>
                    <button
                      type="button"
                      className="learner-action-btn"
                      style={{ width: "22px", height: "22px", padding: 0 }}
                      title="Move Topic Up"
                      disabled={tIndex === 0}
                      onClick={() => handleReorderTopic(mod.id, topic.id, "up")}
                    >
                      <ChevronUp size={12} />
                    </button>
                    <button
                      type="button"
                      className="learner-action-btn"
                      style={{ width: "22px", height: "22px", padding: 0 }}
                      title="Move Topic Down"
                      disabled={tIndex === mod.topics.length - 1}
                      onClick={() => handleReorderTopic(mod.id, topic.id, "down")}
                    >
                      <ChevronDown size={12} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="learner-action-btn btn-delete"
                    style={{ width: "22px", height: "22px" }}
                    title="Delete Topic"
                    onClick={() => handleDeleteTopic(mod.id, topic.id)}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
