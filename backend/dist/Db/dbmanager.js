import mongodbSerive from "./dbconnection.js";
export class DbManager {
    dbService;
    constructor(dbService) {
        this.dbService = dbService;
    }
    async connect() {
        await this.dbService.mongodb.connect();
    }
}
//# sourceMappingURL=dbmanager.js.map