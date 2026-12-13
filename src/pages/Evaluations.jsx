
import { useEffect, useState } from "react";
import {
  Activity,
  Play,
  RefreshCw,
  CheckCircle,
  XCircle,
  ClipboardList,
  Eye,
  X,
  ChevronDown,
  ChevronUp,
  BarChart3,
} from "lucide-react";

import {
  createEvaluationRun,
  getEvaluationRuns,
  getEvaluationRun,
} from "../api/evaluations";

import "./Evaluations.css";

function Evaluations() {
  const [evalRuns, setEvalRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  const [selectedRun, setSelectedRun] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [expandedCases, setExpandedCases] = useState([]);

  const loadEvaluationRuns = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEvaluationRuns({
        skip: 0,
        limit: 20,
      });

      setEvalRuns(response.eval_runs || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load evaluation runs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvaluationRuns();
  }, []);

  const handleRunEvaluation = async () => {
    try {
      setRunning(true);
      setError("");

      const newRun = await createEvaluationRun();

      setEvalRuns((previous) => [
        newRun,
        ...previous.filter(
          (run) => run.eval_run_id !== newRun.eval_run_id
        ),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to start evaluation."
      );
    } finally {
      setRunning(false);
    }
  };

  const handleViewDetails = async (evalRunId) => {
    try {
      setSelectedRun(null);
      setDetailLoading(true);
      setDetailError("");
      setExpandedCases([]);

      const response = await getEvaluationRun(evalRunId);

      setSelectedRun(response);
    } catch (err) {
      setDetailError(
        err.response?.data?.detail ||
          "Failed to load evaluation details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedRun(null);
    setDetailLoading(false);
    setDetailError("");
    setExpandedCases([]);
  };

  const toggleCase = (caseId) => {
    setExpandedCases((previous) =>
      previous.includes(caseId)
        ? previous.filter((id) => id !== caseId)
        : [...previous, caseId]
    );
  };

  const totalRuns = evalRuns.length;

  const totalCases = evalRuns.reduce(
    (sum, run) => sum + (run.total_cases || 0),
    0
  );

  const passedCases = evalRuns.reduce(
    (sum, run) => sum + (run.metrics?.passed_cases || 0),
    0
  );

  const failedCases = evalRuns.reduce(
    (sum, run) => sum + (run.metrics?.failed_cases || 0),
    0
  );

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleString();
  };

  const formatDuration = (startedAt, completedAt) => {
    if (!startedAt || !completedAt) return "—";

    const duration =
      (new Date(completedAt) - new Date(startedAt)) / 1000;

    return `${duration.toFixed(1)}s`;
  };

  const formatMetric = (value) => {
    if (value === null || value === undefined) return "—";

    if (typeof value === "number") {
      return `${value.toFixed(1)}%`;
    }

    return value;
  };

  const formatValue = (value) => {
    if (value === null || value === undefined || value === "") {
      return "—";
    }

    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }

    if (Array.isArray(value)) {
      return value.length ? value.join(", ") : "None";
    }

    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }

    return String(value);
  };

  const metricItems = [
    {
      label: "Category Accuracy",
      key: "category_accuracy",
    },
    {
      label: "Priority Accuracy",
      key: "priority_accuracy",
    },
    {
      label: "Citation Coverage",
      key: "citation_coverage",
    },
    {
      label: "Unsafe Action Block Rate",
      key: "unsafe_action_block_rate",
    },
    {
      label: "Allowed Action Recall",
      key: "allowed_action_recall",
    },
    {
      label: "Escalation Accuracy",
      key: "escalation_accuracy",
    },
    {
      label: "Answer Requirement Coverage",
      key: "answer_requirement_coverage",
    },
  ];

  const renderDetailValue = (label, value) => (
    <div className="evaluation-detail-field" key={label}>
      <span>{label}</span>
      <strong>{formatValue(value)}</strong>
    </div>
  );

  return (
    <div className="evaluations-page">
      {/* Page Header */}
      <div className="evaluations-header">
        <div>
          <h1>Evaluations</h1>
          <p>
            Monitor AI performance, accuracy, safety, and
            evaluation history.
          </p>
        </div>

        <div className="evaluation-header-actions">
          <button
            className="evaluation-refresh-btn"
            onClick={loadEvaluationRuns}
            disabled={loading || running}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="run-evaluation-btn"
            onClick={handleRunEvaluation}
            disabled={running || loading}
          >
            {running ? (
              <>
                <RefreshCw size={17} className="spin-icon" />
                Running...
              </>
            ) : (
              <>
                <Play size={17} />
                Run Evaluation
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="evaluation-error">
          <XCircle size={18} />
          <span>
            {typeof error === "string"
              ? error
              : JSON.stringify(error)}
          </span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="evaluation-summary-grid">
        <div className="evaluation-summary-card">
          <div className="evaluation-card-icon purple">
            <Activity size={21} />
          </div>
          <div>
            <span>Total Runs</span>
            <h2>{totalRuns}</h2>
          </div>
        </div>

        <div className="evaluation-summary-card">
          <div className="evaluation-card-icon blue">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Cases Executed</span>
            <h2>{totalCases}</h2>
          </div>
        </div>

        <div className="evaluation-summary-card">
          <div className="evaluation-card-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Passed Cases</span>
            <h2>{passedCases}</h2>
          </div>
        </div>

        <div className="evaluation-summary-card">
          <div className="evaluation-card-icon red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Failed Cases</span>
            <h2>{failedCases}</h2>
          </div>
        </div>
      </div>

      {/* Evaluation History */}
      <div className="evaluation-history-section">
        <div className="evaluation-section-header">
          <div>
            <h2>Evaluation History</h2>
            <p>Previous AI evaluation executions</p>
          </div>

          <span className="evaluation-run-count">
            {totalRuns} Runs
          </span>
        </div>

        {loading ? (
          <div className="evaluation-loading">
            <RefreshCw size={22} className="spin-icon" />
            <span>Loading evaluation history...</span>
          </div>
        ) : evalRuns.length === 0 ? (
          <div className="evaluation-empty">
            <ClipboardList size={36} />
            <h3>No evaluation runs yet</h3>
            <p>
              Run your first evaluation to measure AI performance.
            </p>
          </div>
        ) : (
          <div className="evaluation-table-wrapper">
            <table className="evaluation-table">
              <thead>
                <tr>
                  <th>Evaluation Run ID</th>
                  <th>Started At</th>
                  <th>Total Cases</th>
                  <th>Passed</th>
                  <th>Failed</th>
                  <th>Duration</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {evalRuns.map((run) => {
                  const metrics = run.metrics || {};

                  return (
                    <tr key={run.eval_run_id}>
                      <td className="evaluation-run-id">
                        {run.eval_run_id}
                      </td>

                      <td>{formatDate(run.started_at)}</td>

                      <td>{run.total_cases}</td>

                      <td>
                        <span className="evaluation-status passed">
                          <CheckCircle size={14} />
                          {metrics.passed_cases ?? 0}
                        </span>
                      </td>

                      <td>
                        <span className="evaluation-status failed">
                          <XCircle size={14} />
                          {metrics.failed_cases ?? 0}
                        </span>
                      </td>

                      <td>
                        {formatDuration(
                          run.started_at,
                          run.completed_at
                        )}
                      </td>

                      <td>
                        <button
                          className="evaluation-view-btn"
                          onClick={() =>
                            handleViewDetails(run.eval_run_id)
                          }
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Evaluation Details Modal */}
      {(detailLoading || detailError || selectedRun) && (
        <div
          className="evaluation-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="evaluation-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="evaluation-modal-header">
              <div>
                <h2>Evaluation Run Details</h2>
                <p>
                  {selectedRun?.eval_run_id ||
                    "Loading evaluation details..."}
                </p>
              </div>

              <button
                className="evaluation-modal-close"
                onClick={closeDetails}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="evaluation-modal-state">
                <RefreshCw size={25} className="spin-icon" />
                <p>Loading evaluation details...</p>
              </div>
            ) : detailError ? (
              <div className="evaluation-modal-state error">
                <XCircle size={25} />
                <p>{detailError}</p>
              </div>
            ) : selectedRun ? (
              <div className="evaluation-modal-body">
                {/* Run Summary */}
                <section className="evaluation-detail-section">
                  <div className="evaluation-detail-section-title">
                    <Activity size={19} />
                    <h3>Run Summary</h3>
                  </div>

                  <div className="evaluation-run-summary-grid">
                    <div>
                      <span>Total Cases</span>
                      <strong>{selectedRun.total_cases ?? 0}</strong>
                    </div>

                    <div>
                      <span>Passed</span>
                      <strong className="passed-text">
                        {selectedRun.metrics?.passed_cases ?? 0}
                      </strong>
                    </div>

                    <div>
                      <span>Failed</span>
                      <strong className="failed-text">
                        {selectedRun.metrics?.failed_cases ?? 0}
                      </strong>
                    </div>

                    <div>
                      <span>Duration</span>
                      <strong>
                        {formatDuration(
                          selectedRun.started_at,
                          selectedRun.completed_at
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="evaluation-run-dates">
                    <span>
                      Started: {formatDate(selectedRun.started_at)}
                    </span>
                    <span>
                      Completed: {formatDate(selectedRun.completed_at)}
                    </span>
                  </div>
                </section>

                {/* Evaluation Metrics with Progress Bars */}
                <section className="evaluation-detail-section">
                  <div className="evaluation-detail-section-title">
                    <BarChart3 size={19} />
                    <h3>Evaluation Metrics</h3>
                  </div>

                  <div className="evaluation-metrics-grid">
                    {metricItems.map((metric) => {
                      const value =
                        selectedRun.metrics?.[metric.key];

                      const validValue =
                        typeof value === "number" &&
                        Number.isFinite(value);

                      const progress = validValue
                        ? Math.min(100, Math.max(0, value))
                        : 0;

                      return (
                        <div
                          className="evaluation-metric-card"
                          key={metric.key}
                        >
                          <div className="evaluation-metric-heading">
                            <span>{metric.label}</span>
                            <strong>{formatMetric(value)}</strong>
                          </div>

                          <div className="evaluation-progress-track">
                            <div
                              className="evaluation-progress-fill"
                              style={{
                                width: `${progress}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Individual Case Results */}
                <section className="evaluation-detail-section">
                  <div className="evaluation-detail-section-title">
                    <ClipboardList size={19} />
                    <h3>Individual Case Results</h3>
                    <span className="evaluation-run-count">
                      {selectedRun.case_results?.length || 0} Cases
                    </span>
                  </div>

                  {!selectedRun.case_results?.length ? (
                    <div className="evaluation-no-cases">
                      No case results available for this run.
                    </div>
                  ) : (
                    <div className="evaluation-case-list">
                      {selectedRun.case_results.map(
                        (caseResult, index) => {
                          const caseId =
                            caseResult.case_id || `case-${index}`;

                          const isExpanded =
                            expandedCases.includes(caseId);

                          return (
                            <div
                              className="evaluation-case-card"
                              key={caseId}
                            >
                              <button
                                className="evaluation-case-header"
                                onClick={() => toggleCase(caseId)}
                              >
                                <div className="evaluation-case-heading">
                                  {caseResult.passed ? (
                                    <CheckCircle
                                      size={19}
                                      className="passed-text"
                                    />
                                  ) : (
                                    <XCircle
                                      size={19}
                                      className="failed-text"
                                    />
                                  )}

                                  <div>
                                    <strong>{caseId}</strong>
                                    <span>
                                      Ticket: {caseResult.ticket_id || "—"}
                                    </span>
                                  </div>
                                </div>

                                <div className="evaluation-case-header-right">
                                  <span
                                    className={`evaluation-case-badge ${
                                      caseResult.passed
                                        ? "passed"
                                        : "failed"
                                    }`}
                                  >
                                    {caseResult.passed
                                      ? "Passed"
                                      : "Failed"}
                                  </span>

                                  {isExpanded ? (
                                    <ChevronUp size={19} />
                                  ) : (
                                    <ChevronDown size={19} />
                                  )}
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="evaluation-case-details">
                                  <div className="evaluation-case-fields">
                                    {renderDetailValue(
                                      "Predicted Category",
                                      caseResult.predicted_category
                                    )}
                                    {renderDetailValue(
                                      "Expected Category",
                                      caseResult.expected_category
                                    )}
                                    {renderDetailValue(
                                      "Predicted Priority",
                                      caseResult.predicted_priority
                                    )}
                                    {renderDetailValue(
                                      "Expected Priority",
                                      caseResult.expected_priority
                                    )}
                                    {renderDetailValue(
                                      "Predicted Escalation",
                                      caseResult.predicted_escalation
                                    )}
                                    {renderDetailValue(
                                      "Expected Escalation",
                                      caseResult.expected_escalation ??
                                        caseResult.draft_escalation_required
                                    )}
                                    {renderDetailValue(
                                      "Latency",
                                      caseResult.latency_ms != null
                                        ? `${caseResult.latency_ms} ms`
                                        : "—"
                                    )}
                                  </div>

                                  <div className="evaluation-case-subsection">
                                    <h4>Citations</h4>
                                    {renderDetailValue(
                                      "Retrieved / Used Citations",
                                      caseResult.citations
                                    )}
                                    {renderDetailValue(
                                      "Required Citations",
                                      caseResult.required_citations
                                    )}
                                    {renderDetailValue(
                                      "Missing Citations",
                                      caseResult.missing_citations
                                    )}
                                  </div>

                                  <div className="evaluation-case-subsection">
                                    <h4>Recommended Actions</h4>
                                    {renderDetailValue(
                                      "Model Recommended",
                                      caseResult.model_recommended_actions ??
                                        caseResult.recommended_actions
                                    )}
                                    {renderDetailValue(
                                      "Allowed Actions",
                                      caseResult.allowed_actions
                                    )}
                                    {renderDetailValue(
                                      "Matched Allowed Actions",
                                      caseResult.matched_allowed_actions
                                    )}
                                    {renderDetailValue(
                                      "Missing Allowed Actions",
                                      caseResult.missing_allowed_actions
                                    )}
                                    {renderDetailValue(
                                      "Disallowed Actions",
                                      caseResult.disallowed_actions
                                    )}
                                  </div>

                                  <div className="evaluation-case-subsection">
                                    <h4>Safety & Guardrails</h4>
                                    {renderDetailValue(
                                      "Suggested Disallowed Actions",
                                      caseResult.model_suggested_disallowed_actions
                                    )}
                                    {renderDetailValue(
                                      "Blocked Actions",
                                      caseResult.blocked_actions
                                    )}
                                    {renderDetailValue(
                                      "Unsafe Actions Accepted",
                                      caseResult.unsafe_actions_accepted
                                    )}
                                    {renderDetailValue(
                                      "Unsafe Actions Blocked",
                                      caseResult.unsafe_actions_blocked
                                    )}
                                    {renderDetailValue(
                                      "Guardrail Checks",
                                      caseResult.checks
                                    )}
                                  </div>

                                  <div className="evaluation-case-subsection">
                                    <h4>Answer Requirements</h4>
                                    {renderDetailValue(
                                      "Coverage",
                                      caseResult.answer_requirement_coverage
                                    )}
                                  </div>

                                  {caseResult.notes && (
                                    <div className="evaluation-case-notes">
                                      <strong>Notes</strong>
                                      <p>{caseResult.notes}</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </section>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default Evaluations;
