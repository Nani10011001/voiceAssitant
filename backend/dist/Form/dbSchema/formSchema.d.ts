import mongoose, { Types } from "mongoose";
interface formSchemaInterface {
    _id?: Types.ObjectId;
    name: string;
    sessionId: string;
    phoneNumber: string;
}
export declare const FormdbSchema: mongoose.Model<formSchemaInterface, {}, {}, {}, mongoose.Document<unknown, {}, formSchemaInterface, {}, mongoose.DefaultSchemaOptions> & formSchemaInterface & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, formSchemaInterface>;
export {};
//# sourceMappingURL=formSchema.d.ts.map