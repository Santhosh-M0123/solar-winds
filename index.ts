import express, {Request, Response, NextFunction, response} from "express";
import cors from "cors";
import { v4 } from "uuid";

import {
    WorkflowSteps,
    WorkflowTemplate,
    TaskRequest,
    Tasks,
    TaskStatus
} from "./interfaces/app.interface";

import { asyncHandler } from "./utils/tryCatch.util";

const app = express();

app.use(cors());

app.use(express.json())

const PORT = process.env.PORT || 8000;

// extend request add a custom data property
export interface ExtendedRequest extends Request {
  data?: {
    tenantId: string;
    userId: string;
    role: string
  };
}

// workflows

const workflows: WorkflowTemplate = {
    id: "template_1",
    name: "sample template",
    steps: [{
        stepId: "step_01",
        role: "manager",
    }, {
        stepId: "step_02",
        role: "checker"
    }, {
        stepId: "step_03",
        role: "admin"
    }]
}

// datastores

const Task = new Map<String, Tasks>()

console.log(Task);

/**
 * TODO
 * 1. API to Create Request that internally create a task
 */

app.post('/api/v1/task/create' ,(req: ExtendedRequest, res: Response, next: NextFunction) => {
    req.data = {
        tenantId: "1",
        userId: "1",
        role: "user"
    }

    next()
}, (req: ExtendedRequest, res: Response, next: NextFunction) => {
    try {
        const payload: TaskRequest = req.body;

        const {tenantId, userId} = req.data!;

        if(!payload){
            res.status(400).json("Payload is required")
        }

        const requestId = v4();
        console.log(requestId)

        const task: Tasks = {
            userid: userId,
            tenantId: tenantId,
            task: {
                ...payload,
                id: requestId
            },
            status: TaskStatus.PENDING,
            workflowTemplate: workflows,
            currentStep: workflows.steps[0],
            currentStepIndex: 0
        }

        const taskId = v4();

        // add the task to the map
        Task.set(taskId, task)

        console.log(Task)
        return res.status(200).json(payload)
    } catch (error) {
        next()
    }
})

app.get("/api/v1/task/status",(req: ExtendedRequest, res: Response, next: NextFunction) => {
    req.data = {
        tenantId: "1",
        userId: "1",
        role: "user"
    }

    next()
}, (req: ExtendedRequest, res: Response, next: NextFunction) =>{
    try{
        const { tenantId, userId } = req.data!;

        // get all user oriented tasks
        const taskList = Array.from(Task).map(task => {
            if(task[1].userid == userId){
                return {
                    status: task[1].status
                }
            }
        })

        return res.status(200).json({
            status: "success",
            data: taskList,
            requestedAt: new Date()
        })
    }
    catch (error) {
        console.log(error)
        next()
    }
})

app.get('/api/v1/task/list', (req: ExtendedRequest, res: Response, next: NextFunction) => {
    req.data = {
        tenantId: "1",
        userId: "2",
        role: "manager"
    }
    next()
}, (req: ExtendedRequest, res: Response, next: NextFunction)  => {
    try {
        const {userId, tenantId, role} = req.data!;
            const taskList = Array.from(Task).map(task => {
            if(task[1].currentStep.role == role){
                return task
            }
        })

        return res.status(200).json({
            status: "success",
            data: taskList,
            date: new Date()
        })
    } catch (error) {
        next(error)
    }
})


app.put('/api/v1/task/act', (req: ExtendedRequest, res: Response, next: NextFunction) => {
    req.data = {
        tenantId: "1",
        userId: "2",
        role: "manager"
    }
    next()
}, (req: ExtendedRequest, res: Response, next: NextFunction)  => {
    try {
        const {task_id} = req.body;
        const {userId, tenantId, role} = req.data!;

        // need to update the state
        // need to add it in the transition
        // need to add the audit log

        const task: any = Task.get(task_id);

        const workflows = task?.workflowTemplate;
        const currentStep = task?.currentStep;
        const currentStepIndex = task?.currentStepIndex;

        // if workflow step is greater than index iterate to next or else assume this as the final and change the status to approved.

        // console.log()
        const nextStep = workflows?.length < currentStepIndex ? workflows[currentStepIndex + 1] : null;

        if(!nextStep){
            console.log("updating task status")
            const update = {
                ...task,
                status: TaskStatus.APPROVED
            }
            Task.set(task_id, update)
        }else{
            console.log("updateing next index")
            const update = {
                ...task,
                currentStep: nextStep,
                currentStepIndex: currentStep + 1
            }

            Task.set(task_id, update)

            console.log(Task.get(task_id))
        }

        return res.status(200).json({
            status: "success",
            date: new Date()
        })
    } catch (error) {
        next(error)
    }
})


app.use((req: ExtendedRequest, res: Response) => {
    return res.status(400).json("Something went wrong")
})


app.listen(PORT, (err) => {
    if(!err) console.log(`Application Running on http://localhost:${PORT}/`)
})

