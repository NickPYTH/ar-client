import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/dist/query/react";
import {host} from "shared/config/constants";
import {GroupModel} from "entities/GroupModel";

export type ProfileUserModel = {
    id: number;
    username: string;
    email?: string;
    student_groups?: GroupModel[];
};

export type ProfileModel = {
    id: number;
    user: ProfileUserModel;
    level?: number;
};

export type CurrentProfileModel = {
    id: number;
    username: string;
    first_name?: string;
    last_name?: string;
    is_staff?: boolean;
    is_active?: boolean;
};

export const profileAPI = createApi({
    reducerPath: "profileAPI",
    baseQuery: fetchBaseQuery({
        baseUrl: `${host}/api/profiles`,
        prepareHeaders: (headers) => {
            const token = localStorage.getItem("access");
            if (token) headers.set("authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    endpoints: (build) => ({
        getAll: build.mutation<ProfileModel[], void>({
            query: () => ({url: `/`, method: "GET"}),
        }),
        getMe: build.mutation<CurrentProfileModel, void>({
            query: () => ({url: `/me/`, method: "GET"}),
        }),
    }),
});
