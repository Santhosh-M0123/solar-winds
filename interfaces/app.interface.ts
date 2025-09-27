// Request Interface
export interface TaskRequest{
    id: string;
    amount: Number;
    requestor: String;
    category: String;
    requestAt: Date;
}

// Workflow Template interfaces

export interface WorkflowSteps{
    stepId: string;
    role: 'manager' | 'checker' | 'admin'
    conditionals? : () => {} // used to check the conditional mediyum before passing to the next step
}

export interface WorkflowTemplate{
    id: string;
    name: string;
    steps: WorkflowSteps[];
}

// Task Interfaces
export enum TaskStatus{
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected"
}

export interface Tasks{
    // requestId: string;
    userid: string;
    tenantId: string;
    workflowTemplate?: WorkflowTemplate;
    task: TaskRequest;
    status: TaskStatus;
    currentStep: WorkflowSteps;
    currentStepIndex: Number;
}


// Users and Tenant Interfaces

export interface User{
    id: string;
    name: string;
    tenantId: string;
}

export interface Tenant{
    id: string;
    name: string;
}