import {combineReducers, configureStore} from "@reduxjs/toolkit";
import {userAPI} from "service/UserService";
import userSlice, {CurrentUserModelStateType} from "./slice/UserSlice";
import {articleAPI} from "service/ArticleService";
import {courseAPI} from "service/CourseService";
import {calculatedTestsAPI} from "service/CalculatedTestsService";
import {testAPI} from "service/TestService";
import {groupAPI} from "service/GroupService";
import {analyticsAPI} from "service/AnalyticsService";
import {profileAPI} from "service/ProfileService";
import {userAdminAPI} from "service/UserAdminService";

export type RootStateType = {
    currentUser: CurrentUserModelStateType
};

const rootReducer = combineReducers({
    currentUser: userSlice,
    [userAPI.reducerPath]: userAPI.reducer,
    [articleAPI.reducerPath]: articleAPI.reducer,
    [courseAPI.reducerPath]: courseAPI.reducer,
    [calculatedTestsAPI.reducerPath]: calculatedTestsAPI.reducer,
    [testAPI.reducerPath]: testAPI.reducer,
    [groupAPI.reducerPath]: groupAPI.reducer,
    [analyticsAPI.reducerPath]: analyticsAPI.reducer,
    [profileAPI.reducerPath]: profileAPI.reducer,
    [userAdminAPI.reducerPath]: userAdminAPI.reducer,
})

export const setupStore = () => {
    return configureStore({
        reducer: rootReducer,
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware()
                .concat(userAPI.middleware)
                .concat(articleAPI.middleware)
                .concat(courseAPI.middleware)
                .concat(calculatedTestsAPI.middleware)
                .concat(testAPI.middleware)
                .concat(groupAPI.middleware)
                .concat(analyticsAPI.middleware)
                .concat(profileAPI.middleware)
                .concat(userAdminAPI.middleware)
    })
}

export type RootState = ReturnType<typeof rootReducer>
export type AppStore = ReturnType<typeof setupStore>
export type AppDispatch = AppStore['dispatch']
