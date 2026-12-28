/** Copies only the listed fields, so a request can't set anything else (such as role). */
export const pick = (source: any, fields: string[]) =>
  Object.fromEntries(
    fields.filter((f) => source?.[f] !== undefined).map((f) => [f, source[f]])
  );
