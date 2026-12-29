import {Button, Flex, Input, NotificationArgsProps, Space, Typography} from "antd";
import React, {useEffect, useState} from "react";
import {GetTokenResponseType, userAPI} from "service/UserService";
import {useSelector} from "react-redux";
import {RootStateType} from "store/store";
import {useNavigate} from "react-router-dom";

type NotificationPlacement = NotificationArgsProps['placement'];
const {Title} = Typography;

const LoginPage = () => {

    const notificationAPI = useSelector((state: RootStateType) => state.currentUser.notificationContextApi);

    const [username, setUsername] = useState<string | null>(null);
    const [password, setPassword] = useState<string | null>(null);
    const [accessToken] = useState<string | null>(localStorage.getItem('access'));
    const navigate = useNavigate();

    const showErrorNotification = (placement: NotificationPlacement, msg: string) => {
        notificationAPI?.error({
            message: `Ошибка`,
            description: msg,
            placement,
        });
    };
    const showSuccessNotification = (placement: NotificationPlacement, msg: string) => {
        notificationAPI?.success({
            message: `ОК`,
            description: msg,
            placement,
        });
    };
    const showInfoNotification = (placement: NotificationPlacement, msg: string) => {
        notificationAPI?.info({
            message: `Внимание`,
            description: msg,
            placement,
        });
    };

    const [getTokens, {
        data: getTokensResponse,
        error: getTokensError,
    }] = userAPI.useCreateMutation();
    const [verifyTokenRequest, {
        isSuccess: verifyTokenIsSuccess,
    }] = userAPI.useVerifyMutation();

    const loginHandler = () => {
        if (!username || !password) {
            showInfoNotification('topRight', "Некоторые поля остались пустыми");
            return;
        }
        getTokens({username, password});
    }

    useEffect(() => {
        if (accessToken) {
            verifyTokenRequest({token: accessToken});
        }
    }, []);
    useEffect(() => {
        if (verifyTokenIsSuccess) {
            navigate('/course_list');
        }
    }, [verifyTokenIsSuccess]);
    useEffect(() => {
        if (getTokensResponse) {
            if ('access' in getTokensResponse) {
                let response: GetTokenResponseType = getTokensResponse as GetTokenResponseType;
                if (response.access && response.refresh) {
                    showSuccessNotification('topRight', 'Вход выполнен');
                    localStorage.setItem('access', response.access);
                    localStorage.setItem('refresh', response.refresh);
                    setTimeout(() => navigate('/course_list'), 300);
                }
            }
        }
    }, [getTokensResponse]);
    useEffect(() => {
        if (getTokensError)
            if ('data' in getTokensError) {
                let response: GetTokenResponseType = getTokensError.data as GetTokenResponseType;
                showErrorNotification('topRight', response.detail ?? "");
            }
    }, [getTokensError]);

    return(
        <Flex justify={'center'} align={'center'} style={{minHeight: "70vh"}}>
            <div className="login-card">
                <Title level={3} className="page-title" style={{marginBottom: 20}}>Вход преподавателя</Title>
                <Space direction={'vertical'} style={{width: "100%"}} size="middle">
                    <div>
                        <div style={{fontWeight: 600, marginBottom: 6}}>Пользователь</div>
                        <Input value={username ?? ""} onChange={(e) => setUsername(e.target.value)}/>
                    </div>
                    <div>
                        <div style={{fontWeight: 600, marginBottom: 6}}>Пароль</div>
                        <Input.Password value={password ?? ""} onChange={(e) => setPassword(e.target.value)}/>
                    </div>
                    <Button onClick={loginHandler} type={'primary'} style={{width: "100%"}}>Войти</Button>
                </Space>
            </div>
        </Flex>
    )
}

export default LoginPage;
