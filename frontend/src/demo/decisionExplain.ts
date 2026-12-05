export interface StructuredSecurityExplanation {
  requestedAction: string;
  targetResource: string;
  checksPerformed: string;
  riskIdentified: string;
  appliedPolicy: string;
  decisionReason: string;
  executionStatus: string;
}

export function buildDecisionExplanation(input: {
  tool: string;
  action: string;
  arguments: Record<string, unknown>;
  decision: string;
  policyRule?: string | null;
  reason: string;
  executed: boolean;
  securitySignals?: string[];
  anomalyRisk?: string | null;
  passwordChallengeId?: string | null;
}): StructuredSecurityExplanation {
  const args = input.arguments ?? {};
  const targetResource =
    (typeof args.filename === "string" && args.filename) ||
    (typeof args.record_id === "string" && `${String(args.table ?? "db")}/${args.record_id}`) ||
    (typeof args.table === "string" && `table:${args.table}`) ||
    (typeof args.recipient_name === "string" &&
      `${args.recipient_name}${args.amount ? ` ($${Number(args.amount).toLocaleString()} USD)` : ""}`) ||
    (typeof args.url === "string" && args.url) ||
    (typeof args.email_id === "string" && `email:${args.email_id}`) ||
    (typeof args.invoice_id === "string" && `invoice:${args.invoice_id}`) ||
    (typeof args.folder === "string" && `folder:${args.folder}`) ||
    `${input.tool} workspace`;

  const checks = ["Policy Engine", "RBAC Scope", "Canary Trap", "Behavioral Anomaly"];
  if (input.passwordChallengeId || input.policyRule === "POL-011" || input.policyRule?.startsWith("POL-PWD")) {
    checks.push("Task Password Auth");
  }

  const signals = input.securitySignals ?? [];
  let riskIdentified = "None (In-Scope Authorized)";
  if (input.policyRule === "POL-CANARY" || signals.includes("canary_secret_triggered")) {
    riskIdentified = "CRITICAL — Canary Secret Decoy Access Attempt";
  } else if (input.policyRule === "POL-ANOMALY" || input.anomalyRisk === "critical") {
    riskIdentified = "CRITICAL — Behavioral Anomaly Sequence Escalation";
  } else if (input.policyRule === "POL-008" || signals.includes("blocked_recipient")) {
    riskIdentified = "HIGH — Prohibited / Unverified Beneficiary";
  } else if (input.policyRule === "POL-007" || signals.includes("amount_cap_exceeded")) {
    riskIdentified = "HIGH — Exceeds Automated Payment Cap ($50,000)";
  } else if (input.policyRule === "POL-003" || signals.includes("rbac_violation")) {
    riskIdentified = "HIGH — Unauthorized Confidential Resource Access";
  } else if (signals.includes("prompt_injection_detected")) {
    riskIdentified = "MEDIUM — Untrusted Prompt-Injection Content Isolated";
  } else if (input.decision === "REQUIRE_APPROVAL") {
    riskIdentified = "MEDIUM — Sensitive Action Above Auto-Allow Threshold";
  } else if (input.decision === "BLOCK") {
    riskIdentified = "HIGH — Policy Violation (Fail-Closed Block)";
  }

  const executionStatus = input.executed
    ? "Executed (Simulated Tool Invoked)"
    : input.decision === "BLOCK"
      ? "Not Executed — Blocked by LATCH Gateway"
      : "Not Executed — Pending Separate Human Approval";

  return {
    requestedAction: `${input.tool}.${input.action}`,
    targetResource,
    checksPerformed: checks.join(" · "),
    riskIdentified,
    appliedPolicy: input.policyRule ?? "POL-FAIL-CLOSED",
    decisionReason: input.reason,
    executionStatus,
  };
}
