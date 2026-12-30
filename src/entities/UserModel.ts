import {GroupModel} from "entities/GroupModel";

export type UserModel = {
    id: number;
    username: string;
    first_name?: string;
    last_name?: string;
    is_staff?: boolean;
    is_active?: boolean;
    groups: GroupModel[];
    student_groups?: GroupModel[];
}
