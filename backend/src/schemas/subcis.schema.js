import { body } from "express-validator";
const sabaqLevels = ["AVERAGE", "BAD", "GOOD"];
const subcisStatuses = ["COMPLETED", "REVIEWED", "PENDING"];
export const createSubcisValidator = [
    body("halaqaId")
        .exists()
        .withMessage("halaqaId waa qasab")
        .isInt({ gt: 0 })
        .withMessage("halaqaId waa number positive"),
    body("juz")
        .exists()
        .withMessage("juz waa qasab")
        .isString()
        .withMessage("juz waa string"),
    body("studentId")
        .exists()
        .withMessage("studentId waa qasab")
        .isArray({ min: 1 })
        .withMessage("studentId waa array leh ugu yaraan hal arday")
        .custom((arr) => arr.every((id) => Number.isInteger(id) && id > 0))
        .withMessage("studentId array waa in uu ka kooban yahay numbers positive"),
];
export const updateSubcisValidator = [
    body("halaqaId")
        .optional()
        .isInt({ gt: 0 })
        .withMessage("halaqaId waa number positive"),
    body("juz").optional().isString().withMessage("juz waa string"),
    body("studentId")
        .optional()
        .isArray({ min: 1 })
        .withMessage("studentId waa array leh ugu yaraan hal arday")
        .custom((arr) => arr.every((id) => Number.isInteger(id) && id > 0))
        .withMessage("studentId array waa in uu ka kooban yahay numbers positive"),
    body("level")
        .optional()
        .isIn(sabaqLevels)
        .withMessage(`level waa in uu ka mid yahay: ${sabaqLevels.join(", ")}`),
    body("status")
        .optional()
        .isIn(subcisStatuses)
        .withMessage(`status waa in uu ka mid yahay: ${subcisStatuses.join(", ")}`),
];
//# sourceMappingURL=subcis.schema.js.map