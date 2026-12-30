import {userAPI} from "service/UserService";
import {profileAPI} from "service/ProfileService";
import React, {useEffect, useMemo, useState} from "react";
import {Menu, MenuProps, NotificationArgsProps} from "antd";
import {useSelector} from "react-redux";
import {RootStateType} from "store/store";
import {useLocation, useNavigate} from "react-router-dom";
import {LogoutOutlined} from "@ant-design/icons";

type MenuItem = Required<MenuProps>['items'][number];

const teacherItems: MenuItem[] = [
    {
        label: 'Курсы',
        key: 'course_list',
    },
    {
        label: 'Отчеты',
        key: 'report',
    },
    {
        label: 'Аналитика',
        key: 'analytics',
    },
    {
        label: 'Группы',
        key: 'groups',
    },
    {
        label: 'Пользователи',
        key: 'users',
    },
    {
        label: 'Выйти',
        key: 'logout',
        icon: <LogoutOutlined />,
    },
]

const studentItems: MenuItem[] = teacherItems.filter((item) => item && 'key' in item && item.key !== 'users');

type NotificationPlacement = NotificationArgsProps['placement'];
export const Navbar = () => {

    // States
    let location = useLocation();
    let navigate = useNavigate();
    const api = useSelector((state: RootStateType) => state.currentUser.notificationContextApi);
    const [accessToken, setAccessToken] = useState<string | null>(localStorage.getItem('access'));
    const [refreshToken, setRefreshToken] = useState<string | null>(localStorage.getItem('refresh'));
    const [currentMenuItem, setCurrentMenuItem] = useState('course_list');
    // -----

    // Notifications
    const showErrorNotification = (placement: NotificationPlacement, msg: string) => {
        api?.error({
            message: `Ошибка`,
            description: msg,
            placement,
        });
    };
    const showSuccessNotification = (placement: NotificationPlacement, msg: string) => {
        api?.success({
            message: `ОК`,
            description: msg,
            placement,
        });
    };
    const showInfoNotification = (placement: NotificationPlacement, msg: string) => {
        api?.info({
            message: `Внимание`,
            description: msg,
            placement,
        });
    };
    // -----

    // Web requests
    const [verifyTokenRequest, {
        isError: verifyTokenIsError,
    }] = userAPI.useVerifyMutation();
    const [refreshTokenRequest, {
        data: refreshTokenData,
        isSuccess: refreshTokenIsSuccess,
        isError: refreshTokenIsError,
    }] = userAPI.useRefreshMutation();
    const [getMe, {data: me}] = profileAPI.useGetMeMutation();
    // -----

    const items = useMemo(() => (me?.is_staff ? teacherItems : studentItems), [me]);

    // Effects
    useEffect(() => {
        if (window.location.pathname.indexOf('login') == -1) {
            if (accessToken && refreshToken) {
                verifyTokenRequest({token: accessToken});
                getMe();
            } else {
                localStorage.clear();
                navigate('/login');
            }
        }
    }, []);
    useEffect(() => {
        setCurrentMenuItem(() => {
            if (location.pathname.indexOf("/report") === 0) return 'report';
            if (location.pathname.indexOf("/analytics") === 0) return 'analytics';
            if (location.pathname.indexOf("/groups") === 0) return 'groups';
            if (location.pathname.indexOf("/users") === 0) return 'users';
            return "course_list";
        });
    }, [location]);
    useEffect(() => {
        if (verifyTokenIsError && refreshToken) {
            refreshTokenRequest({'refresh': refreshToken})
        }
    }, [verifyTokenIsError]);
    useEffect(() => {
        if (refreshTokenIsSuccess && refreshTokenData) {
            let accessToken = refreshTokenData.access;
            if (accessToken) {
                localStorage.setItem('access', accessToken);
                showInfoNotification('topRight', 'Токен обновлен')
            }
        }
    }, [refreshTokenIsSuccess]);
    useEffect(() => {
        if (refreshTokenIsError) {
            localStorage.clear();
            navigate('/login');
        }
    }, [refreshTokenIsError])
    // -----

    // Handlers
    const onClick: MenuProps['onClick'] = (e) => {
        console.log('click ', e);
        if (e.key == 'course_list') navigate('/course_list')
        if (e.key == 'report') navigate('/report')
        if (e.key == 'analytics') navigate('/analytics')
        if (e.key == 'groups') navigate('/groups')
        if (e.key == 'users') navigate('/users')
        if (e.key == 'logout') {
            localStorage.clear();
            navigate('/login');
        }
        setCurrentMenuItem(e.key);
    };
    // -----

    if (window.location.pathname.indexOf('login') == -1) return (
        <Menu className="app-navbar" onClick={onClick} selectedKeys={[currentMenuItem]} mode="horizontal" items={items} theme="dark" />
    );
    return (<></>)
}
