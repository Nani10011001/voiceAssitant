interface LoginSchema {
    email: string;
    password: string;
}
export declare class Authservice {
    login(userInfo: LoginSchema): {
        jwtToken: string;
    };
}
export {};
//# sourceMappingURL=login.d.ts.map