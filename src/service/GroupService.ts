import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/dist/query/react";
import {host} from "shared/config/constants"

export type StudentGroupModel = {
    id: number;
    name: string;
    student_ids: number[];
    student_names: string[];
}

export const groupAPI = createApi({
    reducerPath: 'groupAPI',
    baseQuery: fetchBaseQuery({
        baseUrl: `${host}/api/studentGroups`,
        prepareHeaders: (headers, { getState }) => {
            const token = localStorage.getItem('access');
            if (token)
                headers.set('authorization', `Bearer ${token}`);
            return headers;
        },
    }),
    endpoints: (build) => ({
        getAll: build.mutation<StudentGroupModel[], void>({
            query: () => ({ url: `/`, method: 'GET' }),
        }),
        create: build.mutation<StudentGroupModel, {name: string, student_ids?: number[], usernames?: string[]}>({
            query: (body) => ({ url: `/`, method: 'POST', body }),
        }),
        update: build.mutation<StudentGroupModel, {id: number, name: string, student_ids?: number[], usernames?: string[]}>({
            query: (body) => ({ url: `/${body.id}/`, method: 'PUT', body }),
        }),
        delete: build.mutation<void, number>({
            query: (id) => ({ url: `/${id}/`, method: 'DELETE' }),
        }),
    })
});
