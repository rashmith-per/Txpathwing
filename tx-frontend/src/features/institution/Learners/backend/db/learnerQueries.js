/** Pure filter, sort, paginate and statistics functions over learner records. */

const SEARCH_FIELDS = ["fullName", "email", "learnerId", "department", "course"];

const matchers = ({ search, department, batch, status }) =>
  [
    search &&
      search.trim() &&
      ((q) => (r) => SEARCH_FIELDS.some((field) => r[field].toLowerCase().includes(q)))(
        search.trim().toLowerCase(),
      ),
    department &&
      department !== "All departments" &&
      ((r) => r.department.toLowerCase() === department.toLowerCase()),
    batch && batch !== "All batches" && ((r) => r.batch === batch),
    status &&
      status !== "All statuses" &&
      ((r) =>
        r.status.toLowerCase() === status.toLowerCase() ||
        r.learningStatus.toLowerCase() === status.toLowerCase()),
  ].filter(Boolean);

const comparable = (value = "") => {
  const safe = value ?? "";
  return typeof safe === "string" ? safe.toLowerCase() : safe;
};

export function queryLearners(allRecords, options = {}) {
  const {
    search = "",
    department = "",
    batch = "",
    status = "",
    sortBy = "fullName",
    sortOrder = "asc",
    page = 1,
    limit = 10
  } = options;

  const active = matchers({ search, department, batch, status });
  const records = allRecords.filter((record) => active.every((matches) => matches(record)));
  const direction = sortOrder === "asc" ? 1 : -1;

  records.sort((a, b) => {
    const valA = comparable(a[sortBy]);
    const valB = comparable(b[sortBy]);
    return (Number(valA > valB) - Number(valA < valB)) * direction;
  });

  const total = records.length;
  const startIndex = (page - 1) * limit;

  return {
    learners: limit > 0 ? records.slice(startIndex, startIndex + limit) : records,
    total,
    page,
    limit,
    totalPages: limit > 0 ? Math.ceil(total / limit) : 1
  };
}

const countBy = (records, key) =>
  records.reduce((acc, record) => {
    acc[record[key]] = (acc[record[key]] || 0) + 1;
    return acc;
  }, {});

export function computeStatistics(all) {
  const total = all.length;
  const countStatus = (...statuses) =>
    all.filter((learner) => statuses.includes((learner.status || "").toLowerCase())).length;
  const totalProgress = all.reduce((sum, learner) => sum + (learner.progress || 0), 0);

  return {
    total,
    activeThisTerm: countStatus("on track", "placement ready"),
    placementReady: countStatus("placement ready"),
    needSupport: countStatus("needs support", "at risk"),
    averageProgress: total > 0 ? Math.round(totalProgress / total) : 0,
    byDepartment: countBy(all, "department"),
    byStatus: countBy(all, "status")
  };
}
