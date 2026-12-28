import { useState } from "react";

/** Module and topic editing state for one programme's curriculum. */
export function useCurriculumEditor({ program, onRefresh, showMessage }) {
  const [modules, setModules] = useState(() => program?.modules || []);

  // Adding module form state
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleDesc, setModuleDesc] = useState("");

  // Adding topic form state (target moduleId)
  const [addingTopicForModule, setAddingTopicForModule] = useState(null);
  const [topicTitle, setTopicTitle] = useState("");
  const [topicType, setTopicType] = useState("Video");
  const [topicDuration, setTopicDuration] = useState("45");

  // Editing state
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [editModuleTitle, setEditModuleTitle] = useState("");

  // Collapsible accordion state: { [moduleId]: boolean }
  const [collapsedModules, setCollapsedModules] = useState({});

  const toggleModule = (modId) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [modId]: !prev[modId]
    }));
  };

  const collapseAll = () => {
    const all = {};
    modules.forEach((m) => {
      all[m.id] = true;
    });
    setCollapsedModules(all);
  };

  const expandAll = () => {
    setCollapsedModules({});
  };

  const handleAddModule = (e) => {
    e.preventDefault();
    if (!moduleTitle.trim()) return;

    const newModule = {
      id: `mod_${Date.now()}`,
      title: moduleTitle,
      description: moduleDesc,
      order: modules.length + 1,
      topics: []
    };

    setModules((prev) => [...prev, newModule]);

    setModuleTitle("");
    setModuleDesc("");
    setIsAddingModule(false);
    if (showMessage) showMessage("Module added to curriculum.");
    if (onRefresh) onRefresh();
  };

  const handleUpdateModule = (moduleId) => {
    if (!editModuleTitle.trim()) return;

    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, title: editModuleTitle } : m))
    );

    setEditingModuleId(null);
    if (showMessage) showMessage("Module updated.");
    if (onRefresh) onRefresh();
  };

  const handleDeleteModule = (moduleId) => {
    setModules((prev) => prev.filter((m) => m.id !== moduleId));

    if (showMessage) showMessage("Module deleted.");
    if (onRefresh) onRefresh();
  };

  const handleAddTopic = (moduleId) => {
    if (!topicTitle.trim()) return;

    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const currentTopics = m.topics || [];
        const newTopic = {
          id: `top_${Date.now()}`,
          title: topicTitle,
          type: topicType,
          durationMinutes: parseInt(topicDuration, 10) || 45,
          order: currentTopics.length + 1
        };
        return {
          ...m,
          topics: [...currentTopics, newTopic]
        };
      })
    );

    setTopicTitle("");
    setAddingTopicForModule(null);
    setCollapsedModules((prev) => ({ ...prev, [moduleId]: false }));
    if (showMessage) showMessage("Topic added to module.");
    if (onRefresh) onRefresh();
  };

  const handleDeleteTopic = (moduleId, topicId) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          topics: (m.topics || []).filter((t) => t.id !== topicId)
        };
      })
    );

    if (showMessage) showMessage("Topic removed.");
    if (onRefresh) onRefresh();
  };

  const handleReorderTopic = (moduleId, topicId, direction) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const topics = [...(m.topics || [])];
        const index = topics.findIndex((t) => t.id === topicId);
        if (index === -1) return m;

        if (direction === "up" && index > 0) {
          const temp = topics[index];
          topics[index] = topics[index - 1];
          topics[index - 1] = temp;
        } else if (direction === "down" && index < topics.length - 1) {
          const temp = topics[index];
          topics[index] = topics[index + 1];
          topics[index + 1] = temp;
        }
        return { ...m, topics };
      })
    );

    if (showMessage) showMessage(`Topic moved ${direction}.`);
    if (onRefresh) onRefresh();
  };

  return {
    modules,
    isAddingModule,
    setIsAddingModule,
    moduleTitle,
    setModuleTitle,
    moduleDesc,
    setModuleDesc,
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
    collapsedModules,
    toggleModule,
    collapseAll,
    expandAll,
    handleAddModule,
    handleUpdateModule,
    handleDeleteModule,
    handleAddTopic,
    handleDeleteTopic,
    handleReorderTopic,
  };
}
