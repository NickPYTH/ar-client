import {AutoComplete, Button, Card, Checkbox, Flex, Image, Input, InputNumber, Radio, Space, Upload} from "antd";
import React, {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {ArrowLeftOutlined, PlusOutlined} from "@ant-design/icons";
import {QuestionModel} from "entities/QuestionModel";
import {testAPI} from "service/TestService";
import {host} from "shared/config/constants";
import imageCompression from "browser-image-compression";

const questionImageSrc = (image: {name?: string; text?: string}) => {
    if (image.text && image.text.startsWith("data:")) return image.text;
    const name = image.name || image.text;
    return name ? `${host}/api/questionImages/${name}/` : "";
};

const emptyQuestion = (): QuestionModel => ({
    title: "Новый вопрос",
    description: "",
    points: 10,
    question_type: "single",
    answers: [
        {text: "Вариант 1", isCorrect: true},
        {text: "Вариант 2", isCorrect: false},
    ],
    images: [],
});

const TestPage = () => {
    const navigate = useNavigate();
    const parts = window.location.pathname.split('/');
    const courseId = Number(parts[2]);
    const testId = Number.isNaN(Number(parts[4])) ? null : Number(parts[4]);

    const [title, setTitle] = useState("Новый тест");
    const [description, setDescription] = useState("");
    const [passLine, setPassLine] = useState(60);
    const [time, setTime] = useState(10);
    const [questions, setQuestions] = useState<QuestionModel[]>([emptyQuestion()]);

    const [getTest, {data: testData}] = testAPI.useGetMutation();
    const [createTest, {isSuccess: created}] = testAPI.useCreateMutation();
    const [updateTest, {isSuccess: updated}] = testAPI.useUpdateMutation();

    useEffect(() => {
        if (testId) getTest(testId);
    }, []);
    useEffect(() => {
        if (!testData) return;
        setTitle(testData.title);
        setDescription(testData.description);
        setPassLine(Math.round((testData.pass_line ?? 0.6) * 100));
        setTime(testData.time ?? 10);
        setQuestions((testData.questions || []).map((question) => ({
            ...question,
            images: (question.images || []).map((image) => ({
                ...image,
                text: image.name,
            })),
        })));
    }, [testData]);
    useEffect(() => {
        if (created || updated) navigate(-1);
    }, [created, updated]);

    const updateQuestion = (index: number, patch: Partial<QuestionModel>) => {
        setQuestions((prev) => prev.map((item, i) => i === index ? {...item, ...patch} : item));
    };

    const addImage = async (index: number, file: File) => {
        const compressed = await imageCompression(file, {maxSizeMB: 0.4, maxWidthOrHeight: 1280});
        const reader = new FileReader();
        reader.onload = () => {
            const images = [...(questions[index].images || []), {text: String(reader.result)}];
            updateQuestion(index, {images});
        };
        reader.readAsDataURL(compressed);
        return false;
    };

    const save = () => {
        const payload = {
            id: testId ?? undefined,
            title,
            description,
            pass_line: passLine / 100,
            time,
            courseId,
            questions,
        };
        if (testId) updateTest(payload);
        else createTest(payload);
    };

    return (
        <Flex vertical>
            <section className="page-panel">
            <Space direction="vertical" style={{width: "100%"}}>
                <Button icon={<ArrowLeftOutlined/>} onClick={() => navigate(-1)}>Назад</Button>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название теста"/>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Описание"/>
                <Flex gap={12} align="center">
                    <span>Проходной порог, %</span>
                    <InputNumber min={0} max={100} value={passLine} onChange={(value) => setPassLine(Number(value || 0))}/>
                    <span>Время, мин</span>
                    <InputNumber min={1} value={time} onChange={(value) => setTime(Number(value || 1))}/>
                </Flex>
                {questions.map((question, qIndex) => (
                    <Card key={qIndex} title={`Вопрос ${qIndex + 1}`}>
                        <Space direction="vertical" style={{width: "100%"}}>
                            <Input value={question.title} onChange={(e) => updateQuestion(qIndex, {title: e.target.value})}/>
                            <Input value={question.description} onChange={(e) => updateQuestion(qIndex, {description: e.target.value})} placeholder="Описание"/>
                            <Flex gap={12}>
                                <InputNumber min={1} value={question.points} onChange={(value) => updateQuestion(qIndex, {points: Number(value || 1)})}/>
                                <AutoComplete
                                    value={question.question_type === "multiple" ? "Несколько ответов" : "Один ответ"}
                                    style={{width: 220}}
                                    options={[
                                        {value: "single", label: "Один ответ"},
                                        {value: "multiple", label: "Несколько ответов"},
                                    ]}
                                    filterOption={false}
                                    onSelect={(value) => updateQuestion(qIndex, {question_type: value === "multiple" ? "multiple" : "single"})}
                                />
                            </Flex>
                            {(question.answers || []).map((answer, aIndex) => (
                                <Flex key={aIndex} gap={8} align="center">
                                    {question.question_type === "multiple" ? (
                                        <Checkbox
                                            checked={answer.isCorrect}
                                            onChange={(e) => {
                                                const answers = question.answers.map((item, i) => i === aIndex ? {...item, isCorrect: e.target.checked} : item);
                                                updateQuestion(qIndex, {answers});
                                            }}
                                        />
                                    ) : (
                                        <Radio
                                            checked={answer.isCorrect}
                                            onChange={() => {
                                                const answers = question.answers.map((item, i) => ({...item, isCorrect: i === aIndex}));
                                                updateQuestion(qIndex, {answers});
                                            }}
                                        />
                                    )}
                                    <Input
                                        value={answer.text}
                                        onChange={(e) => {
                                            const answers = question.answers.map((item, i) => i === aIndex ? {...item, text: e.target.value} : item);
                                            updateQuestion(qIndex, {answers});
                                        }}
                                    />
                                </Flex>
                            ))}
                            <Button onClick={() => updateQuestion(qIndex, {answers: [...question.answers, {text: "Новый вариант", isCorrect: false}]})}>
                                Добавить ответ
                            </Button>
                            <Flex gap={12} wrap="wrap">
                                {(question.images || []).map((image, iIndex) => (
                                    <Image
                                        key={image.id || image.name || iIndex}
                                        alt={image.name || "Картинка вопроса"}
                                        src={questionImageSrc(image)}
                                        height={180}
                                        style={{
                                            objectFit: "contain",
                                            background: "#f4f7fb",
                                            border: "1px solid #6d7d90",
                                            borderRadius: 4,
                                        }}
                                    />
                                ))}
                            </Flex>
                            <Upload beforeUpload={(file) => { addImage(qIndex, file); return false; }} showUploadList={false}>
                                <Button icon={<PlusOutlined/>}>Картинка</Button>
                            </Upload>
                            <Button danger onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIndex))}>Удалить вопрос</Button>
                        </Space>
                    </Card>
                ))}
                <Button onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}>Добавить вопрос</Button>
                <Button type="primary" onClick={save}>Сохранить тест</Button>
            </Space>
            </section>
        </Flex>
    );
};

export default TestPage;
