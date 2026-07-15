import { Router } from 'express';

import { ProjectController } from './project.controller.js';
import type { ProjectParamsDto } from './dto/project.dto.js';

import { authMiddleware } from '../../middleware/auth.middleware.js';
import { roleMiddleware } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
    createProjectSchema,
    projectIdSchema,
    updateProjectSchema,
} from '../../validation/project.schema.js';

const router = Router();
const projectController = new ProjectController();

router.use(authMiddleware, roleMiddleware(['ADMIN', 'USER']));

router.post(
    '/',
    validate(createProjectSchema),
    projectController.createProject,
);

router.get('/', projectController.getProjects);

router.get<ProjectParamsDto>(
    '/:id',
    validate(projectIdSchema),
    projectController.getProjectById,
);

router.patch<ProjectParamsDto>(
    '/:id',
    validate(updateProjectSchema),
    projectController.updateProject,
);

router.delete<ProjectParamsDto>(
    '/:id',
    roleMiddleware(['ADMIN']),
    validate(projectIdSchema),
    projectController.deleteProject,
);

export const projectRoute = router;
