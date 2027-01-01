import { z } from 'zod';
export declare const modelAssetSchema: z.ZodObject<{
    vehicleSlug: z.ZodString;
    source: z.ZodEnum<["user", "sketchfab", "procedural-fallback", "other"]>;
    sourcePage: z.ZodOptional<z.ZodString>;
    creator: z.ZodString;
    license: z.ZodString;
    attributionText: z.ZodString;
    downloadableVerifiedAt: z.ZodOptional<z.ZodString>;
    localGlb: z.ZodOptional<z.ZodString>;
    optimizedGlb: z.ZodOptional<z.ZodString>;
    textureFormat: z.ZodOptional<z.ZodString>;
    redistributionAllowed: z.ZodDefault<z.ZodBoolean>;
    provenance: z.ZodDefault<z.ZodEnum<["legacy-verified", "externally-verified", "illustrative"]>>;
    status: z.ZodDefault<z.ZodEnum<["verified", "illustrative", "needs-review"]>>;
}, "strip", z.ZodTypeAny, {
    status: "illustrative" | "verified" | "needs-review";
    provenance: "legacy-verified" | "externally-verified" | "illustrative";
    vehicleSlug: string;
    source: "user" | "sketchfab" | "procedural-fallback" | "other";
    creator: string;
    license: string;
    attributionText: string;
    redistributionAllowed: boolean;
    sourcePage?: string | undefined;
    downloadableVerifiedAt?: string | undefined;
    localGlb?: string | undefined;
    optimizedGlb?: string | undefined;
    textureFormat?: string | undefined;
}, {
    vehicleSlug: string;
    source: "user" | "sketchfab" | "procedural-fallback" | "other";
    creator: string;
    license: string;
    attributionText: string;
    status?: "illustrative" | "verified" | "needs-review" | undefined;
    provenance?: "legacy-verified" | "externally-verified" | "illustrative" | undefined;
    sourcePage?: string | undefined;
    downloadableVerifiedAt?: string | undefined;
    localGlb?: string | undefined;
    optimizedGlb?: string | undefined;
    textureFormat?: string | undefined;
    redistributionAllowed?: boolean | undefined;
}>;
export declare const gearSlotSchema: z.ZodUnion<[z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>, z.ZodLiteral<4>, z.ZodLiteral<5>, z.ZodLiteral<6>]>;
export declare const cameraKeyframeSchema: z.ZodObject<{
    id: z.ZodString;
    progress: z.ZodNumber;
    position: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
    target: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
    fov: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    progress: number;
    position: [number, number, number];
    target: [number, number, number];
    fov?: number | undefined;
}, {
    id: string;
    progress: number;
    position: [number, number, number];
    target: [number, number, number];
    fov?: number | undefined;
}>;
export declare const experienceProfileSchema: z.ZodObject<{
    vehicleSlug: z.ZodString;
    gearSlot: z.ZodOptional<z.ZodUnion<[z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>, z.ZodLiteral<4>, z.ZodLiteral<5>, z.ZodLiteral<6>]>>;
    transitionColor: z.ZodString;
    cameraKeyframes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        progress: z.ZodNumber;
        position: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
        target: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
        fov: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        progress: number;
        position: [number, number, number];
        target: [number, number, number];
        fov?: number | undefined;
    }, {
        id: string;
        progress: number;
        position: [number, number, number];
        target: [number, number, number];
        fov?: number | undefined;
    }>, "many">>;
    showroomPosition: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
    featured: z.ZodDefault<z.ZodBoolean>;
    provenance: z.ZodDefault<z.ZodEnum<["legacy-verified", "externally-verified", "illustrative"]>>;
    status: z.ZodDefault<z.ZodEnum<["verified", "illustrative", "needs-review"]>>;
}, "strip", z.ZodTypeAny, {
    status: "illustrative" | "verified" | "needs-review";
    provenance: "legacy-verified" | "externally-verified" | "illustrative";
    vehicleSlug: string;
    transitionColor: string;
    cameraKeyframes: {
        id: string;
        progress: number;
        position: [number, number, number];
        target: [number, number, number];
        fov?: number | undefined;
    }[];
    featured: boolean;
    gearSlot?: 3 | 1 | 2 | 4 | 5 | 6 | undefined;
    showroomPosition?: [number, number, number] | undefined;
}, {
    vehicleSlug: string;
    transitionColor: string;
    status?: "illustrative" | "verified" | "needs-review" | undefined;
    provenance?: "legacy-verified" | "externally-verified" | "illustrative" | undefined;
    gearSlot?: 3 | 1 | 2 | 4 | 5 | 6 | undefined;
    cameraKeyframes?: {
        id: string;
        progress: number;
        position: [number, number, number];
        target: [number, number, number];
        fov?: number | undefined;
    }[] | undefined;
    showroomPosition?: [number, number, number] | undefined;
    featured?: boolean | undefined;
}>;
export declare const discrepancyNoteSchema: z.ZodObject<{
    id: z.ZodString;
    brandSlug: z.ZodString;
    vehicleSlug: z.ZodOptional<z.ZodString>;
    severity: z.ZodEnum<["info", "warning", "audit-flagged"]>;
    summary: z.ZodString;
    resolution: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    brandSlug: string;
    severity: "info" | "warning" | "audit-flagged";
    summary: string;
    resolution: string;
    vehicleSlug?: string | undefined;
}, {
    id: string;
    brandSlug: string;
    severity: "info" | "warning" | "audit-flagged";
    summary: string;
    resolution: string;
    vehicleSlug?: string | undefined;
}>;
export declare const vehicleListQuerySchema: z.ZodObject<{
    brand: z.ZodOptional<z.ZodString>;
    featured: z.ZodOptional<z.ZodEnum<["true", "false"]>>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    featured?: "true" | "false" | undefined;
    brand?: string | undefined;
    search?: string | undefined;
}, {
    featured?: "true" | "false" | undefined;
    brand?: string | undefined;
    search?: string | undefined;
}>;
export type ModelAssetDTO = z.infer<typeof modelAssetSchema>;
export type ExperienceProfileDTO = z.infer<typeof experienceProfileSchema>;
export type GearSlot = z.infer<typeof gearSlotSchema>;
export type CameraKeyframeDTO = z.infer<typeof cameraKeyframeSchema>;
export type DiscrepancyNoteDTO = z.infer<typeof discrepancyNoteSchema>;
export type VehicleListQuery = z.infer<typeof vehicleListQuerySchema>;
//# sourceMappingURL=experience.d.ts.map