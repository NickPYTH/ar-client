import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/dist/query/react";
import {host} from "shared/config/constants";

export type UserAdminModel = {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    name: string;
    is_staff: boolean;
    is_active: boolean;
};

export type UserAdminPayload = {
    username: string;
    first_name?: string;
    last_name?: string;
    is_staff: boolean;
    is_active: boolean;
    password?: string;
};

export const userAdminAPI = createApi({
    reducerPath: "userAdminAPI",
    baseQuery: fetchBaseQuery({
        baseUrl: `${host}/api/users`,
        prepareHeaders: (headers) => {
            const token = localStorage.getItem("access");
            if (token) headers.set("authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    endpoints: (build) => ({
        getAll: build.mutation<UserAdminModel[], void>({
            query: () => ({url: `/`, method: "GET"}),
        }),
        create: build.mutation<UserAdminModel, UserAdminPayload>({
            query: (body) => ({url: `/`, method: "POST", body}),
        }),
        update: build.mutation<UserAdminModel, UserAdminPayload & {id: number}>({
            query: ({id, ...body}) => ({url: `/${id}/`, method: "PATCH", body}),
        }),
        setPassword: build.mutation<{detail?: string}, {id: number, password: string}>({
            query: ({id, password}) => ({url: `/${id}/set_password/`, method: "POST", body: {password}}),
        }),
        deactivate: build.mutation<UserAdminModel, number>({
            query: (id) => ({url: `/${id}/deactivate/`, method: "POST"}),
        }),
    }),
});
