import { z } from "zod";
export declare const LoginSchema: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
}, z.core.$strict>;
export declare const FormSchemaValidate: z.ZodObject<{
    name: z.ZodString;
    phoneNumber: z.ZodString;
}, z.core.$strict>;
//# sourceMappingURL=ZodValidation.d.ts.map