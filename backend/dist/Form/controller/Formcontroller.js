import {} from "express";
import { FormSchemaValidate } from "../../Validation/ZodValidation.js";
import { AgentService } from "../../Agent/AgentService.js";
export class FormControllerService {
    FormServeData;
    constructor(FormServeData) {
        this.FormServeData = FormServeData;
    }
    async formController(req, res) {
        try {
            const parseData = FormSchemaValidate.safeParse(req.body);
            if (!parseData.success) {
                return res.status(400).json({
                    success: false,
                    message: "Validation error",
                    errors: parseData.error.format()
                });
            }
            const { formShema } = await this.FormServeData.formDataFun(parseData.data);
            return res.status(200).json({
                success: true,
                message: "form is created successfully",
                formInfo: {
                    formSessionId: formShema.sessionId,
                    name: formShema.name,
                    phoneNumber: formShema.phoneNumber
                }
            });
        }
        catch (error) {
            console.log(error);
            const message = error instanceof Error ? error.message : "form server error";
            return res.status(500).json({
                success: false,
                message
            });
        }
    }
}
//# sourceMappingURL=Formcontroller.js.map