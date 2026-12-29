import {AutoComplete, Card, Flex, Table, TableProps, Typography} from "antd";
import {Column, Pie} from "@ant-design/plots";
import React, {useEffect, useMemo, useState} from "react";
import {analyticsAPI} from "service/AnalyticsService";
import {startsWithFilter, textFilters} from "shared/lib/tableFilters";

const {Title, Text} = Typography;

type RankingRow = {
    userId: number;
    username: string;
    bestPercent: number;
    userPoints: number;
    maxPoints: number;
    passed: boolean;
    attempts: number;
};

const AnalyticsPage = () => {
    const [testId, setTestId] = useState<number | null>(null);
    const [groupId, setGroupId] = useState<number | null>(null);
    const [testQuery, setTestQuery] = useState("");
    const [groupQuery, setGroupQuery] = useState("");
    const [getAnalytics, {data}] = analyticsAPI.useGetMutation();

    useEffect(() => {
        getAnalytics({test_id: testId, group_id: groupId});
    }, [testId, groupId]);

    const testOptions = useMemo(
        () => (data?.tests || []).map((test) => ({value: String(test.id), label: test.title})),
        [data]
    );
    const groupOptions = useMemo(
        () => (data?.groups || []).map((group) => ({value: String(group.id), label: group.name})),
        [data]
    );

    const ranking: RankingRow[] = data?.ranking || [];
    const rankingColumns: TableProps<RankingRow>["columns"] = [
        {title: "Место", width: 90, render: (_: unknown, __: RankingRow, index: number) => index + 1},
        {
            title: "Студент",
            dataIndex: "username",
            filters: textFilters(ranking.map((row) => row.username)),
            filterSearch: true,
            onFilter: (value, row) => startsWithFilter(value, row.username),
        },
        {title: "Лучший %", dataIndex: "bestPercent"},
        {title: "Баллы", render: (_: unknown, row: RankingRow) => `${row.userPoints}/${row.maxPoints}`},
        {
            title: "Сдал",
            filters: [{text: "Да", value: "Да"}, {text: "Нет", value: "Нет"}],
            onFilter: (value, row) => (row.passed ? "Да" : "Нет") === value,
            render: (_: unknown, row: RankingRow) => row.passed ? "Да" : "Нет",
        },
        {title: "Попытки", dataIndex: "attempts"},
    ];

    return (
        <Flex vertical gap="middle">
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={3} className="page-title">Аналитика обучения</Title>
                </div>
                <Text className="page-muted">
                    Сводка по лучшей попытке студента: доля сдавших, средний балл, сравнение групп, распределение баллов и рейтинг.
                </Text>
                <Flex gap={12} wrap="wrap" style={{marginTop: 16}}>
                    <AutoComplete
                        allowClear
                        placeholder="Все тесты"
                        style={{width: 280}}
                        value={testQuery}
                        options={testOptions}
                        filterOption={(input, option) =>
                            String(option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                        }
                        onChange={(value) => {
                            setTestQuery(value);
                            if (!value) setTestId(null);
                        }}
                        onSelect={(value, option) => {
                            setTestId(Number(value));
                            setTestQuery(String(option.label ?? ""));
                        }}
                    />
                    <AutoComplete
                        allowClear
                        placeholder="Все группы"
                        style={{width: 280}}
                        value={groupQuery}
                        options={groupOptions}
                        filterOption={(input, option) =>
                            String(option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                        }
                        onChange={(value) => {
                            setGroupQuery(value);
                            if (!value) setGroupId(null);
                        }}
                        onSelect={(value, option) => {
                            setGroupId(Number(value));
                            setGroupQuery(String(option.label ?? ""));
                        }}
                    />
                </Flex>
            </section>
            <Flex gap={12} wrap="wrap">
                <Card className="metric-card" title="Сдали" style={{minWidth: 180, flex: 1}}>{data?.passRate ?? 0}%</Card>
                <Card className="metric-card" title="Средний балл" style={{minWidth: 180, flex: 1}}>{data?.averageScore ?? 0}%</Card>
                <Card className="metric-card" title="Студенты" style={{minWidth: 180, flex: 1}}>{data?.studentCount ?? 0}</Card>
                <Card className="metric-card" title="Попытки" style={{minWidth: 180, flex: 1}}>{data?.attemptCount ?? 0}</Card>
            </Flex>
            <section className="page-panel">
                <div className="analytics-charts">
                    <div>
                        <Title level={5}>Распределение баллов</Title>
                        <Column data={data?.scoreDistribution || []} xField="bucket" yField="count" height={280} />
                    </div>
                    <div>
                        <Title level={5}>Сравнение групп: средний балл</Title>
                        <Column data={data?.groupComparison || []} xField="name" yField="averageScore" height={280} />
                    </div>
                    <div>
                        <Title level={5}>Сдали / не сдали</Title>
                        <Pie
                            data={[
                                {type: "Сдали", value: data?.passedCount || 0},
                                {type: "Не сдали", value: Math.max((data?.studentCount || 0) - (data?.passedCount || 0), 0)},
                            ].filter((item) => item.value > 0)}
                            angleField="value"
                            colorField="type"
                            height={280}
                            label={false}
                            pieStyle={{stroke: "transparent", lineWidth: 0}}
                        />
                    </div>
                </div>
            </section>
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={4} className="page-title">Рейтинг</Title>
                </div>
                <Table
                    bordered
                    rowKey="userId"
                    dataSource={ranking}
                    pagination={false}
                    columns={rankingColumns}
                />
            </section>
        </Flex>
    );
};

export default AnalyticsPage;
