import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/dist/query/react";
import {host} from "shared/config/constants"

export type AnalyticsResponse = {
    passRate: number;
    averageScore: number;
    attemptCount: number;
    studentCount: number;
    passedCount: number;
    scoreDistribution: {bucket: string, count: number}[];
    ranking: {
        userId: number;
        username: string;
        bestPercent: number;
        userPoints: number;
        maxPoints: number;
        passed: boolean;
        attempts: number;
    }[];
    groupComparison: {
        id: number;
        name: string;
        students: number;
        passRate: number;
        averageScore: number;
    }[];
    tests: {id: number, title: string, pass_line: number}[];
    groups: {id: number, name: string}[];
}

export const analyticsAPI = createApi({
    reducerPath: 'analyticsAPI',
    baseQuery: fetchBaseQuery({
        baseUrl: `${host}/api/analytics`,
        prepareHeaders: (headers, { getState }) => {
            const token = localStorage.getItem('access');
            if (token)
                headers.set('authorization', `Bearer ${token}`);
            return headers;
        },
    }),
    endpoints: (build) => ({
        get: build.mutation<AnalyticsResponse, {test_id?: number | null, group_id?: number | null}>({
            query: (params) => {
                const search = new URLSearchParams();
                if (params.test_id) search.set('test_id', String(params.test_id));
                if (params.group_id) search.set('group_id', String(params.group_id));
                const qs = search.toString();
                return { url: qs ? `/?${qs}` : `/`, method: 'GET' };
            },
        }),
    })
});
