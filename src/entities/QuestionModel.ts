import {AnswerModel} from "entities/AnswerModel";

export type QuestionImageModel = {
    id?: number;
    name?: string;
    order?: number;
    text?: string;
}

export type QuestionModel = {
    id?: number;
    title: string;
    description: string;
    answers: AnswerModel[];
    points?: number;
    question_type?: 'single' | 'multiple';
    images?: QuestionImageModel[];
}
