import React, { useState, useEffect } from 'react';
import {Pie} from '@ant-design/plots';
import {CalculatedTestModel} from "entities/CalculatedTestModel";

type PropsType = {
    data: CalculatedTestModel[]
}

const percentOf = (record: CalculatedTestModel) => {
    if (typeof record.percent === 'number') return record.percent / 100;
    if (record.max_points) return (record.user_points || 0) / record.max_points;
    return 0;
}

export const GroupPieChart = (props:PropsType) => {
    const [data, setData] = useState<any[]>([]);

    useEffect(() => {
        let preparedRecords:{type: string, value: number}[] = [
            {type: "Не сдал", value: 0},
            {type: "Удов", value: 0},
            {type: "Хорошо", value: 0},
            {type: "Отлично", value: 0}
        ];
        props.data.forEach((record) => {
            const percent = percentOf(record);
            const passLine = record.test.pass_line ?? 0.6;
            let bucket = "Не сдал";
            if (percent >= 0.81) bucket = "Отлично";
            else if (percent >= 0.61) bucket = "Хорошо";
            else if (percent >= passLine) bucket = "Удов";
            const preparedRecord = preparedRecords.find((pr) => pr.type == bucket);
            if (preparedRecord) preparedRecord.value += 1;
        });
        setData(preparedRecords.filter((item) => item.value > 0));
    }, [props]);

    const config = {
        data,
        angleField: 'value',
        colorField: 'type',
        label: false as const,
        pieStyle: {
            stroke: 'transparent',
            lineWidth: 0,
        },
        height: 280,
        legend: {
            position: 'right' as const,
        },
    };

    return <Pie {...config} />;
};
