import { Router } from 'express';

import { TaskController } from './task.controller.js';
import type { TaskParamsDto } from './dto/task.dto.js';

import { authMiddleware } from '../../middleware/auth.middleware.js';
import { roleMiddleware } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
    createTaskSchema,
    taskParamsSchema,
    updateTaskSchema,
} from '../../validation/task.schema.js';

const router = Router({ mergeParams: true });
const taskController = new TaskController();

router.use(authMiddleware, roleMiddleware(['ADMIN', 'USER']));

router.post('/', validate(createTaskSchema), taskController.createTask);

router.get('/', taskController.getTasks);

router.get<TaskParamsDto>(
    '/:id',
    validate(taskParamsSchema),
    taskController.getTaskById,
);

router.patch<TaskParamsDto>(
    '/:id',
    validate(updateTaskSchema),
    taskController.updateTask,
);

router.delete<TaskParamsDto>(
    '/:id',
    validate(taskParamsSchema),
    taskController.deleteTask,
);

export const taskRoute = router;
