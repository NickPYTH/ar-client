import {Button, Flex, Input, Modal, Popconfirm, Space, Table, TableProps, Typography} from "antd";
import React, {useEffect, useMemo, useState} from "react";
import {groupAPI, StudentGroupModel} from "service/GroupService";
import {profileAPI, ProfileModel} from "service/ProfileService";
import {includesFilter, startsWithFilter, textFilters} from "shared/lib/tableFilters";

const {Title} = Typography;

type StudentRow = {
    id: number;
    username: string;
    groups: string;
};

type StudentPickTableProps = {
    students: StudentRow[];
    loading: boolean;
    selectedStudentIds: number[];
    onChange: (ids: number[]) => void;
};

const StudentPickTable = ({students, loading, selectedStudentIds, onChange}: StudentPickTableProps) => {
    const studentColumns: TableProps<StudentRow>["columns"] = [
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
            filters: textFilters(students.map((student) => student.username)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.username),
        },
        {
            title: "Группы",
            dataIndex: "groups",
            key: "groups",
            filters: textFilters(students.flatMap((student) => student.groups.split(", ").filter(Boolean))),
            filterSearch: true,
            onFilter: (value, record) => includesFilter(value, record.groups),
            render: (value: string) => value || "Без группы",
        },
    ];

    return (
        <Table
            bordered
            rowKey="id"
            columns={studentColumns}
            dataSource={students}
            loading={loading}
            pagination={{defaultPageSize: 8}}
            rowSelection={{
                selectedRowKeys: selectedStudentIds,
                onChange: (keys) => onChange(keys.map((key) => Number(key))),
                columnWidth: 56,
            }}
        />
    );
};

const GroupsPage = () => {
    const [name, setName] = useState("Новая группа");
    const [editing, setEditing] = useState<StudentGroupModel | null>(null);
    const [editorOpen, setEditorOpen] = useState(false);
    const [studentPickerOpen, setStudentPickerOpen] = useState(false);
    const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
    const [groupForStudents, setGroupForStudents] = useState<StudentGroupModel | null>(null);

    const [getGroups, {data: groups, isLoading: isGroupsLoading}] = groupAPI.useGetAllMutation();
    const [createGroup, {isSuccess: created}] = groupAPI.useCreateMutation();
    const [updateGroup, {isSuccess: updated}] = groupAPI.useUpdateMutation();
    const [deleteGroup, {isSuccess: deleted}] = groupAPI.useDeleteMutation();
    const [getProfiles, {data: profiles, isLoading: isProfilesLoading}] = profileAPI.useGetAllMutation();
    const [getMe, {data: me}] = profileAPI.useGetMeMutation();

    useEffect(() => {
        getGroups();
        getProfiles();
        getMe();
    }, []);
    useEffect(() => {
        if (created || updated || deleted) {
            getGroups();
            getProfiles();
        }
    }, [created, updated, deleted]);

    const students: StudentRow[] = useMemo(() => {
        if (!me?.username) return [];
        const teacherName = me.username;
        const unique = new Map<string, StudentRow>();
        (profiles || []).forEach((profile: ProfileModel) => {
            const username = profile.user?.username;
            if (!username || username === teacherName) return;
            if (unique.has(username)) return;
            unique.set(username, {
                id: profile.id,
                username,
                groups: (profile.user.student_groups || []).map((group) => group.name).join(", "),
            });
        });
        return Array.from(unique.values());
    }, [profiles, me]);

    const openCreate = () => {
        setEditing(null);
        setName("Новая группа");
        setSelectedStudentIds([]);
        setEditorOpen(true);
    };

    const openEdit = (group: StudentGroupModel) => {
        setEditing(group);
        setName(group.name);
        setSelectedStudentIds(group.student_ids || []);
        setEditorOpen(true);
    };

    const openStudentPickerForGroup = (group: StudentGroupModel) => {
        setGroupForStudents(group);
        setSelectedStudentIds(group.student_ids || []);
        setStudentPickerOpen(true);
    };

    const saveEditor = () => {
        if (editing) updateGroup({id: editing.id, name, student_ids: selectedStudentIds});
        else createGroup({name, student_ids: selectedStudentIds});
        setEditorOpen(false);
        setEditing(null);
        setName("Новая группа");
        setSelectedStudentIds([]);
    };

    const saveStudentsForGroup = () => {
        if (!groupForStudents) return;
        updateGroup({
            id: groupForStudents.id,
            name: groupForStudents.name,
            student_ids: selectedStudentIds,
        });
        setStudentPickerOpen(false);
        setGroupForStudents(null);
    };

    const groupColumns: TableProps<StudentGroupModel>["columns"] = [
        {
            title: "ИД",
            dataIndex: "id",
            key: "id",
            width: 80,
            sorter: (a, b) => a.id - b.id,
        },
        {
            title: "Группа",
            dataIndex: "name",
            key: "name",
            filters: textFilters((groups || []).map((group) => group.name)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.name),
        },
        {
            title: "Студентов",
            key: "count",
            width: 120,
            render: (_, record) => (record.student_names || []).length,
        },
        {
            title: "Состав",
            key: "students",
            filters: textFilters((groups || []).flatMap((group) => group.student_names || [])),
            filterSearch: true,
            onFilter: (value, record) => (record.student_names || []).some((item) => includesFilter(value, item)),
            render: (_, record) => (record.student_names || []).join(", ") || "Нет студентов",
        },
        {
            title: "Действия",
            key: "actions",
            width: 340,
            render: (_, record) => (
                <Space>
                    <Button onClick={() => openStudentPickerForGroup(record)}>Добавить студентов</Button>
                    <Button onClick={() => openEdit(record)}>Изменить</Button>
                    <Popconfirm title="Удалить группу?" onConfirm={() => deleteGroup(record.id)}>
                        <Button danger>Удалить</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <Flex vertical gap="middle">
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={3} className="page-title">Учебные группы</Title>
                    <Button type="primary" onClick={openCreate}>Создать группу</Button>
                </div>
                <Table
                    bordered
                    rowKey="id"
                    columns={groupColumns}
                    dataSource={groups || []}
                    loading={isGroupsLoading}
                    pagination={{defaultPageSize: 10}}
                />
            </section>

            <Modal
                open={editorOpen}
                title={editing ? "Изменить группу" : "Создать группу"}
                onCancel={() => setEditorOpen(false)}
                onOk={saveEditor}
                okText={editing ? "Сохранить группу" : "Создать группу"}
                cancelText="Отмена"
                width={860}
                destroyOnClose
            >
                <Flex vertical gap="small">
                    <div>Название группы</div>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Название группы"/>
                    <div>Студенты</div>
                    <StudentPickTable
                        students={students}
                        loading={isProfilesLoading}
                        selectedStudentIds={selectedStudentIds}
                        onChange={setSelectedStudentIds}
                    />
                </Flex>
            </Modal>

            <Modal
                open={studentPickerOpen}
                title="Выберите студентов"
                onCancel={() => setStudentPickerOpen(false)}
                onOk={saveStudentsForGroup}
                okText="Сохранить состав"
                cancelText="Отмена"
                width={860}
                destroyOnClose
            >
                <StudentPickTable
                    students={students}
                    loading={isProfilesLoading}
                    selectedStudentIds={selectedStudentIds}
                    onChange={setSelectedStudentIds}
                />
            </Modal>
        </Flex>
    );
};

export default GroupsPage;
