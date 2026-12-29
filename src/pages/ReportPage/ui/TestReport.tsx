import {CalculatedTestModel} from "entities/CalculatedTestModel";
import {Divider, Flex, Table, TableProps, Typography} from "antd";
import React, {useEffect} from "react";
import {GroupPieChart} from "./GroupPieChart";
import {startsWithFilter, textFilters} from "shared/lib/tableFilters";

type PropsType = {
    data: CalculatedTestModel[];
    selectedGroupId: number;
    selectedTestId: number;
};

const {Text} = Typography;

const bestAttempt = (data: CalculatedTestModel[], userId: number, testId: number) => {
    return data
        .filter((record) => record.user.id == userId && Number(record.test.id) == testId)
        .sort((a, b) => (b.user_points || 0) - (a.user_points || 0))[0];
};

const inGroup = (record: CalculatedTestModel, groupId: number) => {
    return (record.student_groups || record.user.student_groups || []).some((group) => group.id == groupId);
};

export const TestReport = (props: PropsType) => {
    const [filteredData, setFilteredData] = React.useState<CalculatedTestModel[]>([]);

    useEffect(() => {
        const filtered = props.data.filter((record) => {
            return inGroup(record, props.selectedGroupId) && Number(record.test.id) == props.selectedTestId;
        });
        const unique = filtered.reduce((acc: CalculatedTestModel[], record: CalculatedTestModel) => {
            if (!acc.find((item) => item.user.id == record.user.id)) {
                const best = bestAttempt(props.data, record.user.id, props.selectedTestId);
                return acc.concat([best || record]);
            }
            return acc;
        }, []);
        setFilteredData(unique);
    }, [props.selectedGroupId, props.selectedTestId, props.data]);

    const columns: TableProps<CalculatedTestModel>['columns'] = [
        {
            title: 'Пользователь',
            dataIndex: 'user',
            key: 'user',
            filters: textFilters(filteredData.map((record) => record.user.username)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.user.username),
            render: (_, record) => (<div>{record.user.username}</div>),
        },
        {
            title: 'Группа',
            key: 'group',
            filters: textFilters(filteredData.flatMap((record) => (record.student_groups || record.user.student_groups || []).map((group) => group.name))),
            filterSearch: true,
            onFilter: (value, record) => (record.student_groups || record.user.student_groups || []).some((group) => startsWithFilter(value, group.name)),
            render: (_, record) => (<div>{(record.student_groups || record.user.student_groups || []).map((group) => group.name).join(', ')}</div>),
        },
        {
            title: 'Экзамен',
            key: 'title',
            filters: textFilters(filteredData.map((record) => record.test.title)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.test.title),
            render: (_, record) => (<div>{record.test.title}</div>),
        },
        {
            title: 'Лучший результат',
            key: 'mark',
            render: (_, record) => (<div>{record.percent ?? 0}%</div>),
        },
        {
            title: 'Всего попыток',
            key: 'tries_count',
            render: (_, record) => (
                <div>{props.data.filter((item) => item.user.id == record.user.id && Number(item.test.id) == props.selectedTestId).length}</div>
            ),
        },
    ];

    const passLine = filteredData[0]?.test.pass_line ?? 0.6;

    return (
        <Flex vertical gap={'small'}>
            <Table
                bordered
                style={{width: '100%'}}
                columns={columns}
                pagination={false}
                dataSource={filteredData}
                rowKey="id"
            />
            <Divider />
            <div className="page-panel report-summary" style={{marginBottom: 0}}>
                <Flex vertical gap={'small'} style={{minHeight: 300}}>
                    <Text strong>Общий итог по учебной группе</Text>
                    <Text>Количество человек в группе: {filteredData.length}</Text>
                    <Text>Количество сдавших экзамен: {
                        filteredData.filter((record) => (record.percent || 0) / 100 >= passLine).length
                    }</Text>
                    <Text>Количество не сдавших экзамен: {
                        filteredData.filter((record) => (record.percent || 0) / 100 < passLine).length
                    }</Text>
                </Flex>
                {filteredData.length > 0 &&
                    <div className="report-chart">
                        <GroupPieChart data={filteredData}/>
                    </div>
                }
            </div>
        </Flex>
    )
}
