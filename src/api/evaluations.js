
import api from "./axios";

// Run all evaluation cases or selected cases
export const createEvaluationRun = async (caseIds = null) => {
  const response = await api.post("/eval-runs", {
    case_ids: caseIds,
  });

  return response.data;
};

// Get all evaluation runs
export const getEvaluationRuns = async (params = {}) => {
  const response = await api.get("/eval-runs", { params });
  return response.data;
};

// Get a single evaluation run with case results
export const getEvaluationRun = async (evalRunId) => {
  const response = await api.get(`/eval-runs/${evalRunId}`);
  return response.data;
};
