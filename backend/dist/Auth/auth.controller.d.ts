import { Authservice } from "./login.js";
import { type Request, type Response } from "express";
export declare class AuthController {
    private Auth;
    constructor(Auth: Authservice);
    loginServicesController(req: Request, res: Response): Response<any, Record<string, any>>;
}
//# sourceMappingURL=auth.controller.d.ts.map