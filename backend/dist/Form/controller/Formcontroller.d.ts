import { type Request, type Response } from "express";
import type { FormService } from "../form.js";
export declare class FormControllerService {
    private FormServeData;
    constructor(FormServeData: FormService);
    formController(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
//# sourceMappingURL=Formcontroller.d.ts.map