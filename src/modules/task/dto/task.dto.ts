import type { ParamsDictionary } from 'express-serve-static-core';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED';

export interface CreateTaskDto {
    title: string;

    description: string;
}

export interface UpdateTaskDto {
    title?: string;

    description?: string | null;

    status?: TaskStatus;
}

export interface ProjectTaskParamsDto extends ParamsDictionary {
    projectId: string;
}

export interface TaskParamsDto extends ParamsDictionary {
    projectId: string;

    id: string;
}
