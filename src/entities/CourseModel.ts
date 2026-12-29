import {ArticleModel} from "entities/ArticleModel";
import {TestModel} from "entities/TestModel";

export type CourseModel = {
    id: number | null;
    title: string;
    description: string;
    theories: ArticleModel[];
    tests?: TestModel[];
}
