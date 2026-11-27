import jwt from "jsonwebtoken";
import { email } from "zod";
import { AuthFailureResponse, BadRequestResponse } from "../core/apireponse.js";
export class Authservice {
    login(userInfo) {
        const { email, password } = userInfo;
        if (!email || !password) {
            throw new BadRequestResponse("all fields are required");
        }
        if (email !== process.env.ADMIN_EMAIL || password !== process.env.PASSWORD) {
            throw new AuthFailureResponse();
        }
        const jwtToken = jwt.sign({ email }, process.env.JWTSERECT, { expiresIn: "7d" });
        return {
            jwtToken
        };
    }
}
//# sourceMappingURL=login.js.map