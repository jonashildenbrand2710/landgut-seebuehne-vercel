// A repeat request through the two-field form must not erase known CRM details.
export function leadContactFields(
  input: { firstName: string; lastName: string; phone: string },
  existing: boolean
) {
  return {
    ...(!existing || input.lastName
      ? { couple_name: [input.firstName, input.lastName].filter(Boolean).join(" ") }
      : {}),
    ...(input.phone ? { phone: input.phone } : !existing ? { phone: "nicht angegeben" } : {})
  };
}
