import {QuestionModel} from "entities/QuestionModel";

export type TestModel = {
    id?: number | string;
    title: string;
    description: string;
    questions: QuestionModel[];
    pass_line?: number;
    time?: number;
    order?: number;
    courseId?: number;
}
