import type { ParamsDictionary } from 'express-serve-static-core';

export interface CreateProjectDto {
    title: string;

    description: string;
}

export interface UpdateProjectDto {
    title?: string;

    description?: string;
}

export interface ProjectParamsDto extends ParamsDictionary {
    id: string;
}
