import mongoose, { Types, Schema } from "mongoose";
import { string } from "zod";
import { required } from "zod/mini";
const formSchema = new mongoose.Schema({
    name: {
        type: Schema.Types.String,
        required: true
    },
    sessionId: {
        type: Schema.Types.String,
        required: true
    },
    phoneNumber: {
        type: Schema.Types.String,
        required: true,
        unique: true
    }
});
export const FormdbSchema = mongoose.model("formshema", formSchema);
//# sourceMappingURL=formSchema.js.map