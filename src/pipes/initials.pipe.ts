import { Pipe, PipeTransform } from '@angular/core';

const TITLES = /^(د|دكتور|دكتورة|أ\.د|dr|prof)\.?$/i;

// "د. أحمد عاطف" gives "أ ع". A zero-width gap keeps Arabic letters from joining.
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string | null | undefined): string {
    return (name ?? '')
      .split(/\s+/)
      .filter((word) => word && !TITLES.test(word))
      .slice(0, 2)
      .map((word) => word[0])
      .join('\u200c ');
  }
}
