interface formInterface {
    name: string;
    phoneNumber: string;
}
export declare class FormService {
    formDataFun(formData: formInterface): Promise<{
        formShema: any;
    }>;
}
export {};
//# sourceMappingURL=form.d.ts.map