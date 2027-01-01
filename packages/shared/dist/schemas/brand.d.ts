import { z } from 'zod';
export declare const quickFactSchema: z.ZodObject<{
    value: z.ZodString;
    count: z.ZodOptional<z.ZodNumber>;
    suffix: z.ZodOptional<z.ZodString>;
    label: z.ZodString;
}, "strip", z.ZodTypeAny, {
    value: string;
    label: string;
    count?: number | undefined;
    suffix?: string | undefined;
}, {
    value: string;
    label: string;
    count?: number | undefined;
    suffix?: string | undefined;
}>;
export declare const brandThemeSchema: z.ZodObject<{
    primary: z.ZodString;
    accent: z.ZodString;
}, "strip", z.ZodTypeAny, {
    primary: string;
    accent: string;
}, {
    primary: string;
    accent: string;
}>;
export declare const brandSchema: z.ZodObject<{
    slug: z.ZodString;
    brandKey: z.ZodString;
    name: z.ZodString;
    evBrand: z.ZodString;
    tagline: z.ZodOptional<z.ZodString>;
    shortDescription: z.ZodOptional<z.ZodString>;
    logo: z.ZodOptional<z.ZodString>;
    officialUrl: z.ZodOptional<z.ZodString>;
    evUrl: z.ZodOptional<z.ZodString>;
    heroImage: z.ZodOptional<z.ZodString>;
    heroCaption: z.ZodOptional<z.ZodString>;
    checkedDate: z.ZodOptional<z.ZodString>;
    quickFacts: z.ZodDefault<z.ZodArray<z.ZodObject<{
        value: z.ZodString;
        count: z.ZodOptional<z.ZodNumber>;
        suffix: z.ZodOptional<z.ZodString>;
        label: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        value: string;
        label: string;
        count?: number | undefined;
        suffix?: string | undefined;
    }, {
        value: string;
        label: string;
        count?: number | undefined;
        suffix?: string | undefined;
    }>, "many">>;
    theme: z.ZodObject<{
        primary: z.ZodString;
        accent: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        primary: string;
        accent: string;
    }, {
        primary: string;
        accent: string;
    }>;
    disclaimer: z.ZodOptional<z.ZodString>;
    legacyRoutes: z.ZodOptional<z.ZodObject<{
        brandPage: z.ZodString;
        evPage: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        brandPage: string;
        evPage: string;
    }, {
        brandPage: string;
        evPage: string;
    }>>;
    sourceFile: z.ZodOptional<z.ZodString>;
    modelCount: z.ZodDefault<z.ZodNumber>;
    provenance: z.ZodDefault<z.ZodEnum<["legacy-verified", "externally-verified", "illustrative"]>>;
    status: z.ZodDefault<z.ZodEnum<["verified", "illustrative", "needs-review"]>>;
    verificationNotes: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    status: "illustrative" | "verified" | "needs-review";
    slug: string;
    brandKey: string;
    name: string;
    evBrand: string;
    quickFacts: {
        value: string;
        label: string;
        count?: number | undefined;
        suffix?: string | undefined;
    }[];
    theme: {
        primary: string;
        accent: string;
    };
    modelCount: number;
    provenance: "legacy-verified" | "externally-verified" | "illustrative";
    verificationNotes: string[];
    tagline?: string | undefined;
    shortDescription?: string | undefined;
    logo?: string | undefined;
    officialUrl?: string | undefined;
    evUrl?: string | undefined;
    heroImage?: string | undefined;
    heroCaption?: string | undefined;
    checkedDate?: string | undefined;
    disclaimer?: string | undefined;
    legacyRoutes?: {
        brandPage: string;
        evPage: string;
    } | undefined;
    sourceFile?: string | undefined;
}, {
    slug: string;
    brandKey: string;
    name: string;
    evBrand: string;
    theme: {
        primary: string;
        accent: string;
    };
    status?: "illustrative" | "verified" | "needs-review" | undefined;
    tagline?: string | undefined;
    shortDescription?: string | undefined;
    logo?: string | undefined;
    officialUrl?: string | undefined;
    evUrl?: string | undefined;
    heroImage?: string | undefined;
    heroCaption?: string | undefined;
    checkedDate?: string | undefined;
    quickFacts?: {
        value: string;
        label: string;
        count?: number | undefined;
        suffix?: string | undefined;
    }[] | undefined;
    disclaimer?: string | undefined;
    legacyRoutes?: {
        brandPage: string;
        evPage: string;
    } | undefined;
    sourceFile?: string | undefined;
    modelCount?: number | undefined;
    provenance?: "legacy-verified" | "externally-verified" | "illustrative" | undefined;
    verificationNotes?: string[] | undefined;
}>;
export type BrandDTO = z.infer<typeof brandSchema>;
export type QuickFactDTO = z.infer<typeof quickFactSchema>;
export type BrandThemeDTO = z.infer<typeof brandThemeSchema>;
//# sourceMappingURL=brand.d.ts.map