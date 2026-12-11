// Reads a text field from a submitted form. Forms send line breaks as \r\n, so turn them back into \n.
export function textField(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

// What is wrong with a question, or null when it is fine.
export function topicError(title: string, description: string) {
  if (title.length < 3 || title.length > 150) return "Title must be 3–150 characters.";
  if (description.length > 5000) return "Description is too long.";
  return null;
}

// What is wrong with a comment, or null when it is fine.
export function commentError(body: string, hasImage: boolean) {
  if (body.length > 2000) return "Comment is too long.";
  if (!body && !hasImage) return "Write something or add an image.";
  return null;
}
