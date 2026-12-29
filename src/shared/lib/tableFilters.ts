export const textFilters = (values: Array<string | number | null | undefined>) => {
    const unique = Array.from(new Set(
        values
            .map((value) => (value === null || value === undefined ? "" : String(value).trim()))
            .filter((value) => value.length > 0)
    ));
    return unique.map((text) => ({text, value: text}));
};

export const startsWithFilter = (value: unknown, source: string | number | null | undefined) => {
    return String(source ?? "").toLowerCase().indexOf(String(value ?? "").toLowerCase()) === 0;
};

export const includesFilter = (value: unknown, source: string | number | null | undefined) => {
    return String(source ?? "").toLowerCase().indexOf(String(value ?? "").toLowerCase()) >= 0;
};
