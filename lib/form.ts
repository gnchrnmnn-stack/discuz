// Reads a text field from a submitted form. Forms send line breaks as \r\n, so turn them back into \n.
export function textField(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}
