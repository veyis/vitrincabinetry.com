/** Query keys the kitchen estimator adds to its /contact link, with the label each gets in the message. */
const LABELS = {
  town: "Town",
  layout: "Layout",
  scenario: "Scenario",
  range: "Estimated range",
} as const;

/** Opening text for the contact message, or "" when the visitor did not come from the estimator. */
export function estimateSummary(params: { get(name: string): string | null }): string {
  const lines = Object.entries(LABELS).flatMap(([key, label]) => {
    const value = params.get(key)?.trim().slice(0, 80);
    return value ? [`${label}: ${value}`] : [];
  });
  return lines.length ? `From the kitchen estimator\n${lines.join("\n")}\n\n` : "";
}
