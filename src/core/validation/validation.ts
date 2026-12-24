export interface MajikSKUValidationIssue {
  readonly field: string;
  readonly message: string;
}

export class MajikSKUValidationError extends Error {
  readonly issues: readonly MajikSKUValidationIssue[];

  constructor(issues: readonly MajikSKUValidationIssue[]) {
    super(issues.map((issue) => issue.field + ": " + issue.message).join("; "));
    this.name = "MajikSKUValidationError";
    this.issues = [...issues];
  }
}
