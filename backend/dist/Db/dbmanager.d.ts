import mongodbSerive from "./dbconnection.js";
interface DatabaseType {
    connect: () => Promise<void>;
}
interface DatabaseService {
    mongodb: mongodbSerive;
}
export declare class DbManager implements DatabaseType {
    private readonly dbService;
    constructor(dbService: DatabaseService);
    connect(): Promise<void>;
}
export {};
//# sourceMappingURL=dbmanager.d.ts.map