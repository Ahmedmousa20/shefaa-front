// "عبد الرحمن" and "عبدالرحمن", "أحمد" and "احمد" are the same name. The API compares the same way (PersonName.cs).
export function isSameName(first: string, second: string): boolean {
  return simplify(first) === simplify(second);
}

function simplify(name: string): string {
  return name.replace(/\s/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
}
