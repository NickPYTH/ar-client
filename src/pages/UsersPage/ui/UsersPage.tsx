import {AutoComplete, Button, Flex, Input, Modal, Popconfirm, Result, Space, Table, TableProps, Typography} from "antd";
import React, {useEffect, useMemo, useState} from "react";
import {useNavigate} from "react-router-dom";
import {profileAPI} from "service/ProfileService";
import {userAdminAPI, UserAdminModel} from "service/UserAdminService";
import {startsWithFilter, textFilters} from "shared/lib/tableFilters";

const {Title} = Typography;

const ROLE_OPTIONS = [
    {value: "teacher", label: "Преподаватель"},
    {value: "student", label: "Студент"},
];

const ACTIVE_OPTIONS = [
    {value: "active", label: "Активен"},
    {value: "inactive", label: "Отключен"},
];

const roleLabel = (isStaff: boolean) => (isStaff ? "Преподаватель" : "Студент");
const activeLabel = (isActive: boolean) => (isActive ? "Активен" : "Отключен");

const matchOption = (input: string, option?: {label?: string; value?: string}) =>
    String(option?.label ?? option?.value ?? "").toLowerCase().includes(input.toLowerCase());

const UsersPage = () => {
    const navigate = useNavigate();
    const [editorOpen, setEditorOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [editing, setEditing] = useState<UserAdminModel | null>(null);
    const [passwordUser, setPasswordUser] = useState<UserAdminModel | null>(null);
    const [username, setUsername] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [roleQuery, setRoleQuery] = useState("Студент");
    const [isStaff, setIsStaff] = useState(false);
    const [activeQuery, setActiveQuery] = useState("Активен");
    const [isActive, setIsActive] = useState(true);
    const [password, setPassword] = useState("");
    const [formError, setFormError] = useState("");

    const [getMe, {data: me, isError: meError, isSuccess: meSuccess}] = profileAPI.useGetMeMutation();
    const [getUsers, {data: users, isLoading, error: usersError}] = userAdminAPI.useGetAllMutation();
    const [createUser, {isSuccess: created, error: createError}] = userAdminAPI.useCreateMutation();
    const [updateUser, {isSuccess: updated, error: updateError}] = userAdminAPI.useUpdateMutation();
    const [setUserPassword, {isSuccess: passwordSaved, error: passwordError}] = userAdminAPI.useSetPasswordMutation();
    const [deactivateUser, {isSuccess: deactivated}] = userAdminAPI.useDeactivateMutation();

    useEffect(() => {
        getMe();
    }, []);
    useEffect(() => {
        if (meSuccess && me?.is_staff) getUsers();
    }, [meSuccess, me]);
    useEffect(() => {
        if (created || updated || passwordSaved || deactivated) {
            getUsers();
            setEditorOpen(false);
            setPasswordOpen(false);
            setEditing(null);
            setPasswordUser(null);
            setPassword("");
            setFormError("");
        }
    }, [created, updated, passwordSaved, deactivated]);
    useEffect(() => {
        const source = createError || updateError || passwordError;
        if (!source || !("data" in source)) return;
        const data = source.data as Record<string, unknown>;
        const first = Object.values(data)[0];
        if (Array.isArray(first)) setFormError(String(first[0] ?? "Не удалось сохранить"));
        else if (typeof data.detail === "string") setFormError(data.detail);
        else setFormError("Не удалось сохранить");
    }, [createError, updateError, passwordError]);

    const rows = users || [];
    const isTeacher = Boolean(me?.is_staff);

    const resetEditor = () => {
        setUsername("");
        setFirstName("");
        setLastName("");
        setRoleQuery("Студент");
        setIsStaff(false);
        setActiveQuery("Активен");
        setIsActive(true);
        setPassword("");
        setFormError("");
    };

    const openCreate = () => {
        setEditing(null);
        resetEditor();
        setEditorOpen(true);
    };

    const openEdit = (user: UserAdminModel) => {
        setEditing(user);
        setUsername(user.username);
        setFirstName(user.first_name || "");
        setLastName(user.last_name || "");
        setIsStaff(user.is_staff);
        setRoleQuery(roleLabel(user.is_staff));
        setIsActive(user.is_active);
        setActiveQuery(activeLabel(user.is_active));
        setPassword("");
        setFormError("");
        setEditorOpen(true);
    };

    const openPassword = (user: UserAdminModel) => {
        setPasswordUser(user);
        setPassword("");
        setFormError("");
        setPasswordOpen(true);
    };

    const saveEditor = () => {
        if (!username.trim()) {
            setFormError("Логин не указан");
            return;
        }
        if (!editing && !password) {
            setFormError("Пароль не указан");
            return;
        }
        const payload = {
            username: username.trim(),
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            is_staff: isStaff,
            is_active: isActive,
            ...(password ? {password} : {}),
        };
        if (editing) updateUser({id: editing.id, ...payload});
        else createUser(payload);
    };

    const savePassword = () => {
        if (!passwordUser) return;
        if (!password) {
            setFormError("Пароль не указан");
            return;
        }
        setUserPassword({id: passwordUser.id, password});
    };

    const columns: TableProps<UserAdminModel>["columns"] = useMemo(() => [
        {
            title: "ИД",
            dataIndex: "id",
            key: "id",
            width: 80,
            sorter: (a, b) => a.id - b.id,
        },
        {
            title: "Логин",
            dataIndex: "username",
            key: "username",
            filters: textFilters(rows.map((user) => user.username)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.username),
        },
        {
            title: "Имя",
            dataIndex: "name",
            key: "name",
            filters: textFilters(rows.map((user) => user.name)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.name),
        },
        {
            title: "Роль",
            key: "role",
            filters: [
                {text: "Преподаватель", value: "Преподаватель"},
                {text: "Студент", value: "Студент"},
            ],
            onFilter: (value, record) => roleLabel(record.is_staff) === value,
            render: (_, record) => roleLabel(record.is_staff),
        },
        {
            title: "Статус",
            key: "status",
            filters: [
                {text: "Активен", value: "Активен"},
                {text: "Отключен", value: "Отключен"},
            ],
            onFilter: (value, record) => activeLabel(record.is_active) === value,
            render: (_, record) => activeLabel(record.is_active),
        },
        {
            title: "Действия",
            key: "actions",
            width: 360,
            render: (_, record) => (
                <Space wrap>
                    <Button onClick={() => openEdit(record)}>Изменить</Button>
                    <Button onClick={() => openPassword(record)}>Пароль</Button>
                    {record.is_active && record.username !== me?.username && (
                        <Popconfirm title="Отключить пользователя?" onConfirm={() => deactivateUser(record.id)}>
                            <Button danger>Отключить</Button>
                        </Popconfirm>
                    )}
                </Space>
            ),
        },
    ], [rows, me]);

    if (meError || usersError || (meSuccess && !isTeacher)) {
        return (
            <Result
                status="403"
                title="Нет доступа"
                subTitle="Администрирование пользователей доступно только преподавателю."
                extra={<Button type="primary" onClick={() => navigate("/course_list")}>К курсам</Button>}
            />
        );
    }

    if (!meSuccess) {
        return null;
    }

    return (
        <Flex vertical gap="middle">
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={3} className="page-title">Пользователи</Title>
                    <Button type="primary" onClick={openCreate}>Создать пользователя</Button>
                </div>
                <Table
                    bordered
                    rowKey="id"
                    columns={columns}
                    dataSource={rows}
                    loading={isLoading}
                    pagination={{defaultPageSize: 10}}
                />
            </section>

            <Modal
                open={editorOpen}
                title={editing ? "Изменить пользователя" : "Создать пользователя"}
                onCancel={() => setEditorOpen(false)}
                onOk={saveEditor}
                okText={editing ? "Сохранить" : "Создать"}
                cancelText="Отмена"
                destroyOnClose
            >
                <Flex vertical gap="small">
                    <div>Логин</div>
                    <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Логин"/>
                    <div>Имя</div>
                    <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Имя"/>
                    <div>Фамилия</div>
                    <Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Фамилия"/>
                    <div>Роль</div>
                    <AutoComplete
                        value={roleQuery}
                        options={ROLE_OPTIONS}
                        filterOption={matchOption}
                        onChange={setRoleQuery}
                        onSelect={(_, option) => {
                            const teacher = option.value === "teacher";
                            setIsStaff(teacher);
                            setRoleQuery(teacher ? "Преподаватель" : "Студент");
                        }}
                    />
                    <div>Статус</div>
                    <AutoComplete
                        value={activeQuery}
                        options={ACTIVE_OPTIONS}
                        filterOption={matchOption}
                        onChange={setActiveQuery}
                        onSelect={(_, option) => {
                            const active = option.value === "active";
                            setIsActive(active);
                            setActiveQuery(active ? "Активен" : "Отключен");
                        }}
                    />
                    {!editing && (
                        <>
                            <div>Пароль</div>
                            <Input.Password value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль"/>
                        </>
                    )}
                    {formError && <div className="page-muted">{formError}</div>}
                </Flex>
            </Modal>

            <Modal
                open={passwordOpen}
                title={passwordUser ? `Пароль: ${passwordUser.username}` : "Пароль"}
                onCancel={() => setPasswordOpen(false)}
                onOk={savePassword}
                okText="Сохранить пароль"
                cancelText="Отмена"
                destroyOnClose
            >
                <Flex vertical gap="small">
                    <div>Новый пароль</div>
                    <Input.Password value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль"/>
                    {formError && <div className="page-muted">{formError}</div>}
                </Flex>
            </Modal>
        </Flex>
    );
};

export default UsersPage;
