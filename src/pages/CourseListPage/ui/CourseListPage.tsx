import {Button, Empty, Flex, NotificationArgsProps, Popconfirm, Space, Spin, Table, TableProps, Typography} from "antd";
import React, {useEffect} from "react";
import {courseAPI} from "service/CourseService";
import {CourseModel} from "entities/CourseModel";
import {RootStateType} from "store/store";
import {useSelector} from "react-redux";
import {useNavigate} from "react-router-dom";
import {PlusCircleOutlined} from "@ant-design/icons";
import {startsWithFilter, textFilters} from "shared/lib/tableFilters";

type NotificationPlacement = NotificationArgsProps['placement'];
const {Title} = Typography;

type CourseRow = CourseModel & {
    currentPoints?: number;
    maxPoints?: number;
};

const CourseListPage = () => {

    const notificationAPI = useSelector((state: RootStateType) => state.currentUser.notificationContextApi);

    const showSuccessNotification = (placement: NotificationPlacement, msg: string) => {
        notificationAPI?.success({
            message: `ОК`,
            description: msg,
            placement,
        });
    };

    let navigate = useNavigate();

    const [getCourses, {
        data: courses,
        isLoading: isCoursesLoading
    }] = courseAPI.useGetAllMutation();
    const [createCourse, {
        data: createdCourse
    }] = courseAPI.useCreateMutation();
    const [deleteCourse, {
        isSuccess: isSuccessDeleteCourse
    }] = courseAPI.useDeleteMutation();

    useEffect(() => {
        getCourses();
    }, []);
    useEffect(() => {
        if (createdCourse)
            if (createdCourse.id) {
                navigate('/course_list/' + createdCourse.id.toString())
            }
    }, [createdCourse]);
    useEffect(() => {
        if (isSuccessDeleteCourse) {
            showSuccessNotification("topRight", "Курс удален.");
            getCourses();
        }
    }, [isSuccessDeleteCourse])

    const createCourseHandler = () => {
        let course: CourseModel = {description: "", id: null, theories: [], tests: [], title: "Новый курс"};
        createCourse(course);
    };
    const deleteCourseHandler = (id:number) => {
        deleteCourse(id);
    };

    const rows = (courses || []) as CourseRow[];

    const columns: TableProps<CourseRow>["columns"] = [
        {
            title: "ИД",
            dataIndex: "id",
            key: "id",
            width: 80,
        },
        {
            title: "Курс",
            dataIndex: "title",
            key: "title",
            filters: textFilters(rows.map((course) => course.title)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.title),
        },
        {
            title: "Описание",
            dataIndex: "description",
            key: "description",
            render: (value: string) => value || "—",
        },
        {
            title: "Действия",
            key: "actions",
            width: 220,
            render: (_, course) => (
                <Space>
                    <Button type="primary" onClick={() => course.id && navigate(course.id.toString())}>Открыть</Button>
                    <Popconfirm title={"Вы точно хотите удалить курс? Это действие необратимо."}
                                onConfirm={()=>course.id && deleteCourseHandler(course.id)}>
                        <Button danger>Удалить</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return(
        <section className="page-panel">
            <div className="page-panel-header">
                <Title level={3} className="page-title">Курсы</Title>
                <Button type="primary" icon={<PlusCircleOutlined />} onClick={createCourseHandler}>Создать курс</Button>
            </div>
            {isCoursesLoading && <Flex justify="center"><Spin size={'large'} style={{margin: 50}}/></Flex>}
            {(rows.length == 0 && !isCoursesLoading) && <Empty style={{margin: 15}}/>}
            {rows.length > 0 && (
                <Table
                    bordered
                    rowKey={(record) => String(record.id)}
                    columns={columns}
                    dataSource={rows}
                    pagination={{defaultPageSize: 10}}
                />
            )}
        </section>
    )
}

export default CourseListPage;
