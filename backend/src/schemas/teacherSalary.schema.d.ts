import type { SalaryStatus } from "../generated/prisma/enums.js";
export interface ICreateTeacherSalary {
    teacherId: number;
    totalSalary: number;
    paidAmount: number;
    status: SalaryStatus;
    month: Date;
}
//# sourceMappingURL=teacherSalary.schema.d.ts.map