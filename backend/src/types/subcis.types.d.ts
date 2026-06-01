import type { SabaqLevel, SubcisStatus } from "../generated/prisma/enums.js";
export interface ICreateSubcis {
    studentId: number[];
    halaqaId: number;
    juz: string;
}
export interface IUpdateSubcis {
    studentId: number[];
    halaqaId: number;
    juz: string;
    level: SabaqLevel;
    status: SubcisStatus;
}
//# sourceMappingURL=subcis.types.d.ts.map