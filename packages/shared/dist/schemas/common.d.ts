import { z } from 'zod';
export declare const MANDATORY_DISCLAIMERS: {
    readonly header: "Fan project, not linked to the brands.";
    readonly specifications: "Price, year and mileage are examples.";
};
export declare const PROVENANCE_LEVELS: readonly ["legacy-verified", "externally-verified", "illustrative"];
export type ProvenanceLevel = (typeof PROVENANCE_LEVELS)[number];
export declare const RECORD_STATUS_VALUES: readonly ["verified", "illustrative", "needs-review"];
export type RecordStatus = (typeof RECORD_STATUS_VALUES)[number];
export declare const slugSchema: z.ZodString;
export declare const hexColorSchema: z.ZodString;
export declare const vec3TupleSchema: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
export declare const provenanceSchema: z.ZodEnum<["legacy-verified", "externally-verified", "illustrative"]>;
export declare const recordStatusSchema: z.ZodEnum<["verified", "illustrative", "needs-review"]>;
//# sourceMappingURL=common.d.ts.map