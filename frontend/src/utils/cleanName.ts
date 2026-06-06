export function cleanName(name: string) {

  return name
    .replace(/\.[^/.]+$/, "")
    .replaceAll(".", " ")
    .replaceAll("_", " ");
}