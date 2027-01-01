import { z } from 'zod';
export declare const vehicleVariantSchema: z.ZodObject<{
    name: z.ZodString;
    battery: z.ZodString;
    range: z.ZodString;
    price: z.ZodString;
    notes: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    battery: string;
    range: string;
    price: string;
    notes: string;
}, {
    name: string;
    battery: string;
    range: string;
    price: string;
    notes?: string | undefined;
}>;
export declare const vehicleSpecItemSchema: z.ZodObject<{
    label: z.ZodString;
    value: z.ZodString;
}, "strip", z.ZodTypeAny, {
    value: string;
    label: string;
}, {
    value: string;
    label: string;
}>;
export declare const vehicleColorSchema: z.ZodObject<{
    name: z.ZodString;
    hex: z.ZodOptional<z.ZodString>;
    tone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    hex?: string | undefined;
    tone?: string | undefined;
}, {
    name: string;
    hex?: string | undefined;
    tone?: string | undefined;
}>;
export declare const vehicleGalleryItemSchema: z.ZodObject<{
    src: z.ZodString;
    alt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    src: string;
    alt: string;
}, {
    src: string;
    alt: string;
}>;
export declare const detailChapterSchema: z.ZodObject<{
    id: z.ZodString;
    part: z.ZodString;
    caption: z.ZodString;
    cameraTarget: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
    cameraPosition: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
    provenance: z.ZodDefault<z.ZodEnum<["legacy-verified", "externally-verified", "illustrative"]>>;
}, "strip", z.ZodTypeAny, {
    provenance: "legacy-verified" | "externally-verified" | "illustrative";
    id: string;
    part: string;
    caption: string;
    cameraTarget?: [number, number, number] | undefined;
    cameraPosition?: [number, number, number] | undefined;
}, {
    id: string;
    part: string;
    caption: string;
    provenance?: "legacy-verified" | "externally-verified" | "illustrative" | undefined;
    cameraTarget?: [number, number, number] | undefined;
    cameraPosition?: [number, number, number] | undefined;
}>;
export declare const vehicleDisplaySchema: z.ZodObject<{
    rarity: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    mileageExample: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    priceExample: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    heroCaption: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    isIllustrative: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    heroCaption: string | null;
    rarity: string | null;
    mileageExample: string | null;
    priceExample: string | null;
    isIllustrative: boolean;
}, {
    heroCaption?: string | null | undefined;
    rarity?: string | null | undefined;
    mileageExample?: string | null | undefined;
    priceExample?: string | null | undefined;
    isIllustrative?: boolean | undefined;
}>;
export declare const vehicleLegacyDetailsSchema: z.ZodObject<{
    startingPrice: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    priceBand: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    batterySummary: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    batteryGroup: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    rangeSummary: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    image: z.ZodString;
    imageAlt: z.ZodString;
    note: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    variants: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        battery: z.ZodString;
        range: z.ZodString;
        price: z.ZodString;
        notes: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        battery: string;
        range: string;
        price: string;
        notes: string;
    }, {
        name: string;
        battery: string;
        range: string;
        price: string;
        notes?: string | undefined;
    }>, "many">>;
    specs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        value: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        value: string;
        label: string;
    }, {
        value: string;
        label: string;
    }>, "many">>;
    colors: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        hex: z.ZodOptional<z.ZodString>;
        tone: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        hex?: string | undefined;
        tone?: string | undefined;
    }, {
        name: string;
        hex?: string | undefined;
        tone?: string | undefined;
    }>, "many">>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodObject<{
        src: z.ZodString;
        alt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        src: string;
        alt: string;
    }, {
        src: string;
        alt: string;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    startingPrice: string | null;
    priceBand: string | null;
    batterySummary: string | null;
    batteryGroup: string | null;
    rangeSummary: string | null;
    image: string;
    imageAlt: string;
    note: string | null;
    variants: {
        name: string;
        battery: string;
        range: string;
        price: string;
        notes: string;
    }[];
    specs: {
        value: string;
        label: string;
    }[];
    colors: {
        name: string;
        hex?: string | undefined;
        tone?: string | undefined;
    }[];
    gallery: {
        src: string;
        alt: string;
    }[];
}, {
    image: string;
    imageAlt: string;
    startingPrice?: string | null | undefined;
    priceBand?: string | null | undefined;
    batterySummary?: string | null | undefined;
    batteryGroup?: string | null | undefined;
    rangeSummary?: string | null | undefined;
    note?: string | null | undefined;
    variants?: {
        name: string;
        battery: string;
        range: string;
        price: string;
        notes?: string | undefined;
    }[] | undefined;
    specs?: {
        value: string;
        label: string;
    }[] | undefined;
    colors?: {
        name: string;
        hex?: string | undefined;
        tone?: string | undefined;
    }[] | undefined;
    gallery?: {
        src: string;
        alt: string;
    }[] | undefined;
}>;
export declare const vehicleSchema: z.ZodObject<{
    slug: z.ZodString;
    legacyId: z.ZodString;
    brandSlug: z.ZodString;
    brandName: z.ZodString;
    name: z.ZodString;
    aliases: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    bodyStyle: z.ZodString;
    rangeKm: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    powerKw: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    batteryKwh: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    acceleration0100: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    topSpeedKph: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    display: z.ZodObject<{
        rarity: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        mileageExample: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        priceExample: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        heroCaption: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        isIllustrative: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        heroCaption: string | null;
        rarity: string | null;
        mileageExample: string | null;
        priceExample: string | null;
        isIllustrative: boolean;
    }, {
        heroCaption?: string | null | undefined;
        rarity?: string | null | undefined;
        mileageExample?: string | null | undefined;
        priceExample?: string | null | undefined;
        isIllustrative?: boolean | undefined;
    }>;
    legacyDetails: z.ZodObject<{
        startingPrice: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        priceBand: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        batterySummary: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        batteryGroup: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        rangeSummary: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        image: z.ZodString;
        imageAlt: z.ZodString;
        note: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        variants: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            battery: z.ZodString;
            range: z.ZodString;
            price: z.ZodString;
            notes: z.ZodDefault<z.ZodOptional<z.ZodString>>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            battery: string;
            range: string;
            price: string;
            notes: string;
        }, {
            name: string;
            battery: string;
            range: string;
            price: string;
            notes?: string | undefined;
        }>, "many">>;
        specs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            label: z.ZodString;
            value: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            value: string;
            label: string;
        }, {
            value: string;
            label: string;
        }>, "many">>;
        colors: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            hex: z.ZodOptional<z.ZodString>;
            tone: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            hex?: string | undefined;
            tone?: string | undefined;
        }, {
            name: string;
            hex?: string | undefined;
            tone?: string | undefined;
        }>, "many">>;
        gallery: z.ZodDefault<z.ZodArray<z.ZodObject<{
            src: z.ZodString;
            alt: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            src: string;
            alt: string;
        }, {
            src: string;
            alt: string;
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        startingPrice: string | null;
        priceBand: string | null;
        batterySummary: string | null;
        batteryGroup: string | null;
        rangeSummary: string | null;
        image: string;
        imageAlt: string;
        note: string | null;
        variants: {
            name: string;
            battery: string;
            range: string;
            price: string;
            notes: string;
        }[];
        specs: {
            value: string;
            label: string;
        }[];
        colors: {
            name: string;
            hex?: string | undefined;
            tone?: string | undefined;
        }[];
        gallery: {
            src: string;
            alt: string;
        }[];
    }, {
        image: string;
        imageAlt: string;
        startingPrice?: string | null | undefined;
        priceBand?: string | null | undefined;
        batterySummary?: string | null | undefined;
        batteryGroup?: string | null | undefined;
        rangeSummary?: string | null | undefined;
        note?: string | null | undefined;
        variants?: {
            name: string;
            battery: string;
            range: string;
            price: string;
            notes?: string | undefined;
        }[] | undefined;
        specs?: {
            value: string;
            label: string;
        }[] | undefined;
        colors?: {
            name: string;
            hex?: string | undefined;
            tone?: string | undefined;
        }[] | undefined;
        gallery?: {
            src: string;
            alt: string;
        }[] | undefined;
    }>;
    detailChapters: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        part: z.ZodString;
        caption: z.ZodString;
        cameraTarget: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
        cameraPosition: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
        provenance: z.ZodDefault<z.ZodEnum<["legacy-verified", "externally-verified", "illustrative"]>>;
    }, "strip", z.ZodTypeAny, {
        provenance: "legacy-verified" | "externally-verified" | "illustrative";
        id: string;
        part: string;
        caption: string;
        cameraTarget?: [number, number, number] | undefined;
        cameraPosition?: [number, number, number] | undefined;
    }, {
        id: string;
        part: string;
        caption: string;
        provenance?: "legacy-verified" | "externally-verified" | "illustrative" | undefined;
        cameraTarget?: [number, number, number] | undefined;
        cameraPosition?: [number, number, number] | undefined;
    }>, "many">>;
    modelAssetSlug: z.ZodOptional<z.ZodString>;
    verifiedFromLegacy: z.ZodDefault<z.ZodBoolean>;
    provenance: z.ZodDefault<z.ZodEnum<["legacy-verified", "externally-verified", "illustrative"]>>;
    status: z.ZodDefault<z.ZodEnum<["verified", "illustrative", "needs-review"]>>;
    verificationNotes: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    status: "illustrative" | "verified" | "needs-review";
    slug: string;
    name: string;
    provenance: "legacy-verified" | "externally-verified" | "illustrative";
    verificationNotes: string[];
    legacyId: string;
    brandSlug: string;
    brandName: string;
    aliases: string[];
    bodyStyle: string;
    rangeKm: number | null;
    powerKw: number | null;
    batteryKwh: number | null;
    acceleration0100: number | null;
    topSpeedKph: number | null;
    display: {
        heroCaption: string | null;
        rarity: string | null;
        mileageExample: string | null;
        priceExample: string | null;
        isIllustrative: boolean;
    };
    legacyDetails: {
        startingPrice: string | null;
        priceBand: string | null;
        batterySummary: string | null;
        batteryGroup: string | null;
        rangeSummary: string | null;
        image: string;
        imageAlt: string;
        note: string | null;
        variants: {
            name: string;
            battery: string;
            range: string;
            price: string;
            notes: string;
        }[];
        specs: {
            value: string;
            label: string;
        }[];
        colors: {
            name: string;
            hex?: string | undefined;
            tone?: string | undefined;
        }[];
        gallery: {
            src: string;
            alt: string;
        }[];
    };
    detailChapters: {
        provenance: "legacy-verified" | "externally-verified" | "illustrative";
        id: string;
        part: string;
        caption: string;
        cameraTarget?: [number, number, number] | undefined;
        cameraPosition?: [number, number, number] | undefined;
    }[];
    verifiedFromLegacy: boolean;
    modelAssetSlug?: string | undefined;
}, {
    slug: string;
    name: string;
    legacyId: string;
    brandSlug: string;
    brandName: string;
    bodyStyle: string;
    display: {
        heroCaption?: string | null | undefined;
        rarity?: string | null | undefined;
        mileageExample?: string | null | undefined;
        priceExample?: string | null | undefined;
        isIllustrative?: boolean | undefined;
    };
    legacyDetails: {
        image: string;
        imageAlt: string;
        startingPrice?: string | null | undefined;
        priceBand?: string | null | undefined;
        batterySummary?: string | null | undefined;
        batteryGroup?: string | null | undefined;
        rangeSummary?: string | null | undefined;
        note?: string | null | undefined;
        variants?: {
            name: string;
            battery: string;
            range: string;
            price: string;
            notes?: string | undefined;
        }[] | undefined;
        specs?: {
            value: string;
            label: string;
        }[] | undefined;
        colors?: {
            name: string;
            hex?: string | undefined;
            tone?: string | undefined;
        }[] | undefined;
        gallery?: {
            src: string;
            alt: string;
        }[] | undefined;
    };
    status?: "illustrative" | "verified" | "needs-review" | undefined;
    provenance?: "legacy-verified" | "externally-verified" | "illustrative" | undefined;
    verificationNotes?: string[] | undefined;
    aliases?: string[] | undefined;
    rangeKm?: number | null | undefined;
    powerKw?: number | null | undefined;
    batteryKwh?: number | null | undefined;
    acceleration0100?: number | null | undefined;
    topSpeedKph?: number | null | undefined;
    detailChapters?: {
        id: string;
        part: string;
        caption: string;
        provenance?: "legacy-verified" | "externally-verified" | "illustrative" | undefined;
        cameraTarget?: [number, number, number] | undefined;
        cameraPosition?: [number, number, number] | undefined;
    }[] | undefined;
    modelAssetSlug?: string | undefined;
    verifiedFromLegacy?: boolean | undefined;
}>;
export type VehicleDTO = z.infer<typeof vehicleSchema>;
export type DetailChapterDTO = z.infer<typeof detailChapterSchema>;
export type VehicleVariantDTO = z.infer<typeof vehicleVariantSchema>;
export type VehicleSpecItemDTO = z.infer<typeof vehicleSpecItemSchema>;
//# sourceMappingURL=vehicle.d.ts.map