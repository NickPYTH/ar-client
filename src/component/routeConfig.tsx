import {RouteProps} from "react-router-dom";
import React from "react";
import UserPage from "pages/UserPage/ui/UserPage";
import {LoginPage} from "pages/LoginPage";
import {CoursePage} from "pages/CoursePage";
import {ArticlePage} from "pages/ArticlePage";
import {CourseListPage} from "pages/CourseListPage";
import {ReportPage} from "pages/ReportPage";
import TestPage from "pages/TestPage/ui/TestPage";
import GroupsPage from "pages/GroupsPage/ui/GroupsPage";
import AnalyticsPage from "pages/AnalyticsPage/ui/AnalyticsPage";
import UsersPage from "pages/UsersPage/ui/UsersPage";

export enum AppRoutes {
    HOME = 'HOME',
    COURSE_LIST = 'COURSE_LIST',
    ARTICLE_LIST = 'ARTICLE_LIST',
    ARTICLE_CREATE = 'ARTICLE_CREATE',
    ARTICLE_UPDATE = 'ARTICLE_UPDATE',
    TEST_CREATE = 'TEST_CREATE',
    TEST_UPDATE = 'TEST_UPDATE',
    REPORT = 'REPORT',
    ANALYTICS = 'ANALYTICS',
    GROUPS = 'GROUPS',
    USERS = 'USERS',
    USER = 'USER',
    LOGIN = 'LOGIN',
}

export const RoutePath: Record<AppRoutes, string> = {
    [AppRoutes.HOME]: '/',
    [AppRoutes.COURSE_LIST]: '/course_list',
    [AppRoutes.ARTICLE_LIST]: '/course_list/:id',
    [AppRoutes.ARTICLE_UPDATE]: '/course_list/:id/:id',
    [AppRoutes.ARTICLE_CREATE]: '/course_list/:id/create',
    [AppRoutes.TEST_CREATE]: '/course_list/:id/test/create',
    [AppRoutes.TEST_UPDATE]: '/course_list/:id/test/:id',
    [AppRoutes.REPORT]: '/report',
    [AppRoutes.ANALYTICS]: '/analytics',
    [AppRoutes.GROUPS]: '/groups',
    [AppRoutes.USERS]: '/users',
    [AppRoutes.USER]: '/user',
    [AppRoutes.LOGIN]: '/login',
}

export const routeConfig: Record<AppRoutes, RouteProps> = {
    [AppRoutes.USER]: {
        path: RoutePath.USER,
        element: <UserPage/>
    },
    [AppRoutes.HOME]: {
        path: RoutePath.HOME,
        element: <CourseListPage/>
    },
    [AppRoutes.COURSE_LIST]: {
        path: RoutePath.COURSE_LIST,
        element: <CourseListPage/>
    },
    [AppRoutes.ARTICLE_LIST]: {
        path: RoutePath.ARTICLE_LIST,
        element: <CoursePage/>
    },
    [AppRoutes.ARTICLE_CREATE]: {
        path: RoutePath.ARTICLE_CREATE,
        element: <ArticlePage/>
    },
    [AppRoutes.ARTICLE_UPDATE]: {
        path: RoutePath.ARTICLE_UPDATE,
        element: <ArticlePage/>
    },
    [AppRoutes.TEST_CREATE]: {
        path: RoutePath.TEST_CREATE,
        element: <TestPage/>
    },
    [AppRoutes.TEST_UPDATE]: {
        path: RoutePath.TEST_UPDATE,
        element: <TestPage/>
    },
    [AppRoutes.LOGIN]: {
        path: RoutePath.LOGIN,
        element: <LoginPage/>
    },
    [AppRoutes.REPORT]: {
        path: RoutePath.REPORT,
        element: <ReportPage/>
    },
    [AppRoutes.ANALYTICS]: {
        path: RoutePath.ANALYTICS,
        element: <AnalyticsPage/>
    },
    [AppRoutes.GROUPS]: {
        path: RoutePath.GROUPS,
        element: <GroupsPage/>
    },
    [AppRoutes.USERS]: {
        path: RoutePath.USERS,
        element: <UsersPage/>
    },
}
