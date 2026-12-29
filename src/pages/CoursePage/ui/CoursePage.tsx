import {
    Button,
    Empty,
    Flex,
    Input,
    NotificationArgsProps,
    Popconfirm,
    Space,
    Spin,
    Table,
    TableProps,
    Typography
} from "antd";
import React, {useEffect, useState} from "react";
import {ArticleModel} from "entities/ArticleModel";
import {Navigate, useNavigate} from "react-router-dom";
import {courseAPI} from "service/CourseService";
import {ArrowLeftOutlined, EditOutlined, PlusCircleOutlined, SaveOutlined} from "@ant-design/icons";
import {CourseModel} from "entities/CourseModel";
import {TestModel} from "entities/TestModel";
import {testAPI} from "service/TestService";
import {useSelector} from "react-redux";
import {RootStateType} from "store/store";
import {articleAPI} from "service/ArticleService";
import {startsWithFilter, textFilters} from "shared/lib/tableFilters";

type NotificationPlacement = NotificationArgsProps['placement'];
const {Title} = Typography;

const CoursePage = () => {

    const api = useSelector((state: RootStateType) => state.currentUser.notificationContextApi);

    const showSuccessNotification = (placement: NotificationPlacement, msg: string) => {
        api?.success({
            message: `ОК`,
            description: msg,
            placement,
        });
    };

    const [title, setTitle] = useState<string>("Заголовок статьи");
    const [editModeTitle, setEditModeTitle] = useState(false);
    const [shouldRedirectToCreate, setShouldRedirectToCreate] = useState(false);
    const [shouldRedirectToCreateTest, setShouldRedirectToCreateTest] = useState(false);
    const navigate = useNavigate();
    const [id] = useState<number | null>(() => {
        let num = window.location.pathname.split('/')[2];
        if (Number.isNaN(Number(num))) return null;
        else return Number(num);
    });

    const [getCourseArticles, {
        data: course,
        isLoading: isCourseLoading,
    }] = courseAPI.useGetMutation();
    const [updateCourse, {
        isSuccess: isSuccessUpdateCourse
    }] = courseAPI.useCreateMutation();
    const [deleteArticle, {
        isSuccess: isDeleteArticleSuccess
    }] = articleAPI.useDeleteMutation();
    const [deleteTest, {
        isSuccess: isDeleteTestSuccess
    }] = testAPI.useDeleteMutation();

    useEffect(() => {
        if (isSuccessUpdateCourse) {
            showSuccessNotification('topRight', 'Название сохранено')
        }
    }, [isSuccessUpdateCourse]);
    useEffect(() => {
        if (id)
            getCourseArticles(id);
    }, []);
    useEffect(() => {
        if (course){
            setTitle(course.title)
        }
    }, [course]);
    useEffect(() => {
        if (isDeleteArticleSuccess && id){
            showSuccessNotification('topRight', 'Статья удалена.')
            getCourseArticles(id);
        }
    }, [isDeleteArticleSuccess])
    useEffect(() => {
        if (isDeleteTestSuccess && id){
            showSuccessNotification('topRight', 'Тест удален.')
            getCourseArticles(id);
        }
    }, [isDeleteTestSuccess])

    const saveTitleHandler = () => {
        setEditModeTitle(prev => !prev);
        if (id && editModeTitle) {
            let course: CourseModel = {description: "", id, theories: [], tests: [], title}
            updateCourse(course);
        }
    };
    const deleteArticleHandler = (id: number) => {
        deleteArticle(id);
    }

    const articleColumns: TableProps<ArticleModel>["columns"] = [
        {
            title: "Статья",
            dataIndex: "title",
            key: "title",
            filters: textFilters((course?.theories || []).map((article) => article.title)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.title),
        },
        {
            title: "Действия",
            key: "actions",
            width: 220,
            render: (_, article) => (
                <Space>
                    <Button type="primary" onClick={() => article.id && navigate(article.id.toString())}>Открыть</Button>
                    <Popconfirm title={"Вы точно хотите удалить статью? Это действие необратимо."}
                                onConfirm={()=>article.id && deleteArticleHandler(article.id)}>
                        <Button danger>Удалить</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const testColumns: TableProps<TestModel>["columns"] = [
        {
            title: "Тест",
            dataIndex: "title",
            key: "title",
            filters: textFilters((course?.tests || []).map((test) => test.title)),
            filterSearch: true,
            onFilter: (value, record) => startsWithFilter(value, record.title),
        },
        {
            title: "Порог",
            key: "pass_line",
            width: 120,
            render: (_, test) => `${Math.round((test.pass_line ?? 0.6) * 100)}%`,
        },
        {
            title: "Вопросов",
            key: "questions",
            width: 120,
            render: (_, test) => test.questions?.length ?? 0,
        },
        {
            title: "Действия",
            key: "actions",
            width: 220,
            render: (_, test) => (
                <Space>
                    <Button type="primary" onClick={() => test.id && navigate(`test/${test.id}`)}>Открыть</Button>
                    <Popconfirm title={"Удалить тест?"}
                                onConfirm={() => test.id && deleteTest(Number(test.id))}>
                        <Button danger>Удалить</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    if (shouldRedirectToCreate) return (<Navigate to="create" />);
    if (shouldRedirectToCreateTest) return (<Navigate to="test/create" />);
    if (isCourseLoading) return (<Flex vertical align={'center'} style={{width: "100%"}}>
                                    <Spin size='large' style={{margin: 50}} />
                                </Flex>)
    return(
        <Flex vertical gap="middle">
            <section className="page-panel">
                <div className="page-panel-header">
                    <Space>
                        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>Назад</Button>
                        {editModeTitle && <Input style={{width: 400}} value={title} onChange={(e) => setTitle(e.target.value)}/>}
                        {!editModeTitle &&  <Title level={3} className="page-title">{title}</Title>}
                        <Button onClick={saveTitleHandler} size={'small'} variant={'outlined'} color={'primary'} icon={editModeTitle ? <SaveOutlined /> : <EditOutlined />}/>
                    </Space>
                    <Space>
                        <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setShouldRedirectToCreate(true)}>Статья</Button>
                        <Button icon={<PlusCircleOutlined />} onClick={() => setShouldRedirectToCreateTest(true)}>Тест</Button>
                    </Space>
                </div>
            </section>
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={4} className="page-title">Статьи</Title>
                </div>
                {(course?.theories?.length == 0 && !isCourseLoading) && <Empty style={{margin: 15}}/>}
                {(course?.theories?.length || 0) > 0 && (
                    <Table
                        bordered
                        rowKey={(record) => String(record.id)}
                        columns={articleColumns}
                        dataSource={course?.theories || []}
                        pagination={false}
                    />
                )}
            </section>
            <section className="page-panel">
                <div className="page-panel-header">
                    <Title level={4} className="page-title">Тесты</Title>
                </div>
                {(course?.tests?.length == 0 && !isCourseLoading) && <Empty description="Тестов пока нет" style={{margin: 15}}/>}
                {(course?.tests?.length || 0) > 0 && (
                    <Table
                        bordered
                        rowKey={(record) => String(record.id)}
                        columns={testColumns}
                        dataSource={course?.tests || []}
                        pagination={false}
                    />
                )}
            </section>
        </Flex>
    )
}

export default CoursePage;
