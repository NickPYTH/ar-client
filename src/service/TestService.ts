import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/dist/query/react";
import {host} from "shared/config/constants"
import {TestModel} from "entities/TestModel";

export const testAPI = createApi({
    reducerPath: 'testAPI',
    baseQuery: fetchBaseQuery({
        baseUrl: `${host}/api/tests`,
        prepareHeaders: (headers, { getState }) => {
            const token = localStorage.getItem('access');
            if (token)
                headers.set('authorization', `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: ['tests'],
    endpoints: (build) => ({
        getAll: build.mutation<TestModel[], void>({
            query: () => ({
                url: `/`,
                method: 'GET'
            }),
        }),
        get: build.mutation<TestModel, number>({
            query: (id) => ({
                url: `/${id}/`,
                method: 'GET'
            }),
        }),
        create: build.mutation<TestModel, TestModel>({
            query: (body) => ({
                url: `/`,
                method: 'POST',
                body
            }),
        }),
        update: build.mutation<TestModel, TestModel>({
            query: (body) => ({
                url: `/${body.id}/`,
                method: 'PUT',
                body
            }),
        }),
        delete: build.mutation<void, number>({
            query: (id) => ({
                url: `/${id}/`,
                method: 'DELETE',
            }),
        }),
    })
});
