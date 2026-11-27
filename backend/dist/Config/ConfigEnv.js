import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
const filename = fileURLToPath(import.meta.url);
const dirfile = path.dirname(filename);
dotenv.config({
    path: path.resolve(dirfile, "../../.env")
});
if (!process.env.PORT)
    console.log("---PORT--- is undefined");
if (!process.env.MONG_URL)
    console.log("MONG_URL is undefined");
if (!process.env.JWTSERECT)
    console.log("jwtsecrete is undefined");
if (!process.env.FRONTEND_URL)
    console.log("frontend url is undefined");
//# sourceMappingURL=ConfigEnv.js.map