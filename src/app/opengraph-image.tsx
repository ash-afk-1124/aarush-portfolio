import { site } from '@/content/site';
import { socialImage, socialSize } from '@/lib/social-image';

export const size = socialSize;
export const contentType = 'image/png';
export const alt = 'Aarush Sharma, Computer Science at the University of Manchester';

export default function Image() {
  return socialImage(['Aarush', 'Sharma'], site.study, 262);
}
