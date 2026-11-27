import jwt, {} from "jsonwebtoken";
export const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.cookie;
        if (!token) {
            return res.status(404).json({
                success: false,
                message: "verification token expired"
            });
        }
        const decode = jwt.verify(token, process.env.JWTSERECT);
        console.log("user json webtoken: ", req.userId);
        req.userId = decode.userId;
        next();
    }
    catch (error) {
        console.error("error at middleware: ", error);
        res.status(500).json({
            success: false,
            message: "server error "
        });
    }
};
//# sourceMappingURL=authMiddleware.js.map