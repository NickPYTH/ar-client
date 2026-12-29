import {Button, Empty, Flex, Modal, Table, TableProps, Typography} from "antd";
import {useSelector} from "react-redux";
import {RootStateType} from "store/store";
import {NotificationPlacement} from "antd/es/notification/interface";
import {calculatedTestsAPI} from "service/CalculatedTestsService";
import {testAPI} from "service/TestService";
import {groupAPI, StudentGroupModel} from "service/GroupService";
import React, {useEffect, useMemo, useState} from "react";
import {CalculatedTestModel} from "entities/CalculatedTestModel";
import {TestModel} from "entities/TestModel";
import {TestReport} from "pages/ReportPage/ui/TestReport";
import {includesFilter, startsWithFilter, textFilters} from "shared/lib/tableFilters";

const {Title} = Typography;

export const ReportPage = () => {

    const api = useSelector((state: RootStateType) => state.currentUser.notificationContextApi);

    const [isVisibleModal, setIsVisibleModal] = useState(false);
    const [selected, setSelected] = useState<CalculatedTestModel | null>(null);
    const [selectedTestId, setSelectedTestId] = useState<number | null>(null);
    const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
    const [examPickerOpen, setExamPickerOpen] = useState(false);
    const [groupPickerOpen, setGroupPickerOpen] = useState(false);

    const [getAll, {
        data: data,
        isLoading: isDataLoading,
        isError: isDataError,
    }] = calculatedTestsAPI.useGetAllMutation();
    const [getTests, {data: tests, isLoading: isTestsLoading}] = testAPI.useGetAllMutation();
    const [getGroups, {data: groups, isLoading: isGroupsLoading}] = groupAPI.useGetAllMutation();

    useEffect(() => {
        getAll();
        getTests();
        getGroups();
    }, []);
    useEffect(() => {
        if (!isVisibleModal) setSelected(null);
    }, [isVisibleModal]);
    useEffect(() => {
        if (isDataError) showErrorNotification('topRight', 'Ошибка загрузки данных');
    }, [isDataError]);

    const showErrorNotification = (placement: NotificationPlacement, msg: string) => {
        api?.error({
            message: `Ошибка`,
            description: msg,
            placement,
        });
    };

    const selectedTest = useMemo(
        () => (tests || []).find((test) => Number(test.id) === selectedTestId) || null,
        [tests, selectedTestId]
    );
    const selectedGroup = useMemo(
        () => (groups || []).find((group) => group.id === selectedGroupId) || null,
        [groups, selectedGroupId]
    );

    const examColumns: TableProps<TestModel>['columns'] = [
        {
            title: 'ИД',
            dataIndex: 'id',
            key: 'id',
            width: 80,
            sorter: (a, b) => Number(a.id || 0) - Number(b.id || 0),
        },
        {
            title: 'Экзамен',
            dataIndex: 'title',
            key: 'title',
            filters: textFilters((tests || []).map((test) => test.title)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.title),
        },
        {
            title: 'Описание',
            dataIndex: 'description',
            key: 'description',
            filters: textFilters((tests || []).map((test) => test.description)),
            filterSearch: true,
            onFilter: (value, record) => includesFilter(value, record.description),
        },
        {
            title: 'Вопросов',
            key: 'questions',
            width: 120,
            render: (_, record) => record.questions?.length ?? 0,
        },
        {
            title: 'Порог',
            key: 'pass_line',
            width: 100,
            render: (_, record) => `${Math.round((record.pass_line ?? 0.6) * 100)}%`,
        },
        {
            title: 'Действие',
            key: 'action',
            width: 130,
            render: (_, record) => (
                <Button
                    type="primary"
                    onClick={() => {
                        setSelectedTestId(Number(record.id));
                        setExamPickerOpen(false);
                    }}
                >
                    Выбрать
                </Button>
            ),
        },
    ];

    const groupColumns: TableProps<StudentGroupModel>['columns'] = [
        {
            title: 'ИД',
            dataIndex: 'id',
            key: 'id',
            width: 80,
            sorter: (a, b) => a.id - b.id,
        },
        {
            title: 'Группа',
            dataIndex: 'name',
            key: 'name',
            filters: textFilters((groups || []).map((group) => group.name)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.name),
        },
        {
            title: 'Студентов',
            key: 'count',
            width: 120,
            render: (_, record) => (record.student_names || []).length,
        },
        {
            title: 'Состав',
            key: 'students',
            filters: textFilters((groups || []).flatMap((group) => group.student_names || [])),
            filterSearch: true,
            onFilter: (value, record) => (record.student_names || []).some((name) => includesFilter(value, name)),
            render: (_, record) => (record.student_names || []).join(', ') || 'Нет студентов',
        },
        {
            title: 'Действие',
            key: 'action',
            width: 130,
            render: (_, record) => (
                <Button
                    type="primary"
                    onClick={() => {
                        setSelectedGroupId(record.id);
                        setGroupPickerOpen(false);
                    }}
                >
                    Выбрать
                </Button>
            ),
        },
    ];

    const columns: TableProps<CalculatedTestModel>['columns'] = [
        {
            title: 'ИД',
            dataIndex: 'id',
            key: 'id',
            sorter: (a, b) => (a.id && b.id) ? a.id - b.id : 0,
            sortDirections: ['descend', 'ascend'],
            defaultSortOrder: 'descend'
        },
        {
            title: 'Группа',
            dataIndex: 'user',
            key: 'group',
            filters: data?.reduce((acc: {
                text: string,
                value: string
            }[], calculatedTestModel: CalculatedTestModel) => {
                const names = (calculatedTestModel.student_groups || calculatedTestModel.user.student_groups || calculatedTestModel.user.groups || [])
                    .map((group) => group.name);
                names.forEach((name) => {
                    if (acc.find((g) => g.text === name) === undefined)
                        acc.push({text: name, value: name});
                });
                return acc;
            }, []),
            filterSearch: true,
            onFilter: (value: any, calculatedTestModel: CalculatedTestModel) => {
                const names = (calculatedTestModel.student_groups || calculatedTestModel.user.student_groups || calculatedTestModel.user.groups || [])
                    .map((group) => group.name);
                return names.some((name) => name.indexOf(String(value)) === 0);
            },
            render: (_, record) => (<div>{(record.student_groups || record.user.student_groups || []).map((group) => group.name).join(', ')}</div>),
        },
        {
            title: 'Пользователь',
            dataIndex: 'user',
            key: 'user',
            filters: data?.reduce((acc: {
                text: string,
                value: string
            }[], calculatedTestModel: CalculatedTestModel) => {
                if (acc.find((g: {
                    text: string,
                    value: string
                }) => g.text === calculatedTestModel.user.username) === undefined)
                    return acc.concat({
                        text: calculatedTestModel.user.username,
                        value: calculatedTestModel.user.username
                    });
                return acc;
            }, []),
            filterSearch: true,
            onFilter: (value: any, calculatedTestModel: CalculatedTestModel) => {
                return calculatedTestModel.user.username.indexOf(value) === 0;
            },
            render: (_, record) => (<div>{record.user.username}</div>),
        },
        {
            title: 'Экзамен',
            dataIndex: 'title',
            key: 'title',
            filters: data?.reduce((acc: {
                text: string,
                value: string
            }[], calculatedTestModel: CalculatedTestModel) => {
                if (acc.find((g: {
                    text: string,
                    value: string
                }) => g.text === calculatedTestModel.test.title) === undefined)
                    return acc.concat({text: calculatedTestModel.test.title, value: calculatedTestModel.test.title});
                return acc;
            }, []),
            filterSearch: true,
            onFilter: (value: any, record: CalculatedTestModel) => {
                return record.test.title.indexOf(value) === 0
            },
            render: (_, record) => (<div>{record.test.title}</div>),
        },
        {
            title: 'Описание',
            dataIndex: 'description',
            key: 'description',
            filters: data?.reduce((acc: {
                text: string,
                value: string
            }[], calculatedTestModel: CalculatedTestModel) => {
                if (acc.find((g: {
                    text: string,
                    value: string
                }) => g.text === calculatedTestModel.test.description) === undefined)
                    return acc.concat({
                        text: calculatedTestModel.test.description,
                        value: calculatedTestModel.test.description
                    });
                return acc;
            }, []),
            filterSearch: true,
            onFilter: (value: any, record: CalculatedTestModel) => {
                return record.test.description.indexOf(value) === 0
            },
            render: (_, record) => (<div>{record.test.description}</div>),
        },
        {
            title: 'Кол-во вопросов',
            dataIndex: 'test',
            key: 'questionCount',
            render: (_, record) => {
                return (<div>{record.test.questions.length}</div>);
            },
        },
        {
            title: 'Кол-во правильных ответов',
            dataIndex: 'test_user_question_answer_list',
            key: 'goodAnswersCount',
            render: (_, record) => {
                let goodAnswersCount = record.test_user_question_answer_list.reduce((acc: number, result) => {
                    if (result.answer.isCorrect) return acc + 1;
                    return acc;
                }, 0);
                return (<div>{goodAnswersCount}</div>);
            },
        },
        {
            title: 'Результат',
            dataIndex: 'percent',
            key: 'mark',
            render: (_, record) => (<div>{record.percent ?? 0}% · {record.user_points ?? 0}/{record.max_points ?? 0}</div>),
        },
    ];

    return (
        <Flex vertical={true} gap={'middle'}>
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={3} className="page-title">Отчет по выбранному экзамену</Title>
                </div>
                <div className="picker-row">
                    <div className="picker-label">Экзамен</div>
                    <div className="picker-value">{selectedTest ? selectedTest.title : "Экзамен не выбран"}</div>
                    <Button type="primary" onClick={() => setExamPickerOpen(true)}>Выбрать</Button>
                </div>
                <div className="picker-row">
                    <div className="picker-label">Группа</div>
                    <div className="picker-value">{selectedGroup ? selectedGroup.name : "Группа не выбрана"}</div>
                    <Button type="primary" onClick={() => setGroupPickerOpen(true)}>Выбрать</Button>
                </div>
                {(selectedGroupId && selectedTestId && data) ?
                    <TestReport data={data} selectedGroupId={selectedGroupId} selectedTestId={selectedTestId}/>
                    :
                    <Empty description={"Выберите экзамен и группу"}/>
                }
            </section>
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={3} className="page-title">Общий отчет по всем пользователям</Title>
                </div>
                <Table
                    bordered
                    rowKey="id"
                    style={{width: '100%'}}
                    columns={columns}
                    dataSource={data}
                    loading={isDataLoading}
                    pagination={{
                        defaultPageSize: 10,
                    }}
                    onRow={(record) => {
                        return {
                            onDoubleClick: () => {
                                setIsVisibleModal(true);
                                setSelected(record);
                            },
                        };
                    }}
                />
            </section>
            <Modal
                open={examPickerOpen}
                title="Выберите экзамен"
                onCancel={() => setExamPickerOpen(false)}
                footer={null}
                width={920}
            >
                <Table
                    bordered
                    rowKey={(record) => String(record.id)}
                    columns={examColumns}
                    dataSource={tests || []}
                    loading={isTestsLoading}
                    pagination={{defaultPageSize: 8}}
                />
            </Modal>
            <Modal
                open={groupPickerOpen}
                title="Выберите группу"
                onCancel={() => setGroupPickerOpen(false)}
                footer={null}
                width={920}
            >
                <Table
                    bordered
                    rowKey="id"
                    columns={groupColumns}
                    dataSource={groups || []}
                    loading={isGroupsLoading}
                    pagination={{defaultPageSize: 8}}
                />
            </Modal>
            <Modal
                open={isVisibleModal}
                title={selected ? `${selected.user.username}: ${selected.test.title}` : "Попытка"}
                onCancel={() => setIsVisibleModal(false)}
                footer={null}
            >
                {selected && (
                    <Flex vertical gap="small">
                        <div>Баллы: {selected.user_points ?? 0} / {selected.max_points ?? 0}</div>
                        <div>Результат: {selected.percent ?? 0}% · {selected.is_passed ? "сдал" : "не сдал"}</div>
                        {(selected.test_user_question_answer_list || []).map((item) => (
                            <div key={item.id}>
                                {item.question.title}: {item.answer.text}
                                {item.answer.isCorrect === true ? " · верно" : item.answer.isCorrect === false ? " · неверно" : ""}
                            </div>
                        ))}
                    </Flex>
                )}
            </Modal>
        </Flex>
    );
}
