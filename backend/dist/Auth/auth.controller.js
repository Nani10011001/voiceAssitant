import { success } from "zod";
import { LoginSchema } from "../Validation/ZodValidation.js";
import { Authservice } from "./login.js";
import {} from "express";
import { ApiResponse, SuccessMsgResponse } from "../core/apireponse.js";
export class AuthController {
    Auth;
    constructor(Auth) {
        this.Auth = Auth;
    }
    loginServicesController(req, res) {
        try {
            const parseData = LoginSchema.safeParse(req.body);
            if (!parseData.success) {
                return res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    errors: parseData.error.format()
                });
            }
            const { jwtToken } = this.Auth.login(parseData.data);
            const token = res.cookie("token", jwtToken, {
                httpOnly: true,
                secure: process.env.PRODUTIONDEV === "dev",
                maxAge: 7 * 60 * 60 * 1000
            });
            return new SuccessMsgResponse("success").send(res);
        }
        catch (error) {
            console.log(error);
            if (error instanceof ApiResponse) {
                return error.send(res);
            }
            const message = error instanceof Error ? error.message : "error at login server";
            return res.status(500).json({
                success: false,
                message
            });
        }
    }
}
//# sourceMappingURL=auth.controller.js.map