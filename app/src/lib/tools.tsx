import { FileTextIcon, ImageIcon, IndianRupeeIcon, TypeIcon } from 'lucide-react';

export type Cat = 'pdf' | 'images' | 'text' | 'money';
export const CATS: { id: Cat; name: string; desc: string; Icon: typeof FileTextIcon; tint: string }[] = [
  {
    id: 'pdf',
    name: 'PDF',
    desc: 'Merge, split and compress PDFs.',
    Icon: FileTextIcon,
    tint: 'bg-red-500/10 text-red-700 dark:text-red-300',
  },
  {
    id: 'images',
    name: 'Image',
    desc: 'Resize, convert and clean images.',
    Icon: ImageIcon,
    tint: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  {
    id: 'text',
    name: 'Text',
    desc: 'Count, convert and compare text.',
    Icon: TypeIcon,
    tint: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
  {
    id: 'money',
    name: 'Money',
    desc: 'Plan savings and net worth.',
    Icon: IndianRupeeIcon,
    tint: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
];
const DESC: Record<string, string> = {
  merge: 'Combine PDFs in order',
  split: 'Pull pages into new files',
  compress: 'Shrink file size',
  'images-to-pdf': 'Turn photos into one PDF',
  'pdf-to-images': 'Export pages as images',
  resize: 'Change width and height',
  convert: 'PNG, JPG, WebP and more',
  crop: 'Trim to any shape',
  'background-remove': 'Cut out the subject',
  'passport-photo': 'Print-ready ID photos',
  qr: 'Make a QR code',
  'qr-scan': 'Read a QR code',
  ocr: 'Copy text from a picture',
  exif: 'See photo metadata',
  'case-converter': 'UPPER, lower, Title case',
  'text-diff': 'Compare two texts',
  'find-replace': 'Swap words in bulk',
  'markdown-editor': 'Write with live preview',
  'lorem-ipsum': 'Placeholder text',
  'slug-generator': 'Clean URL slugs',
  readability: 'Grade reading level',
  'text-cleaner': 'Strip extra spaces',
  'line-tools': 'Sort, dedupe, number lines',
  'net-worth': 'Add up assets and debts',
  'wealth-projection': 'See savings grow',
  'risk-profile': 'Find your risk level',
};
export const POPULAR = [
  '/pdf/merge/',
  '/pdf/compress/',
  '/images/background-remove/',
  '/images/ocr/',
  '/images/qr/',
  '/text/text-diff/',
];
const T = (cat: Cat, slug: string, name: string) => ({
  cat,
  href: `/${cat}/${slug}/`,
  name,
  desc: (cat === 'images' && slug === 'compress' ? 'Smaller images, same look' : DESC[slug]) ?? '',
});
export const TOOLS = [
  T('pdf', 'merge', 'Merge PDF'),
  T('pdf', 'split', 'Split PDF'),
  T('pdf', 'compress', 'Compress PDF'),
  T('pdf', 'images-to-pdf', 'Images to PDF'),
  T('pdf', 'pdf-to-images', 'PDF to images'),
  T('images', 'resize', 'Resize image'),
  T('images', 'compress', 'Compress image'),
  T('images', 'convert', 'Convert image'),
  T('images', 'crop', 'Crop image'),
  T('images', 'background-remove', 'Remove background'),
  T('images', 'passport-photo', 'Passport photo'),
  T('images', 'qr', 'QR code maker'),
  T('images', 'qr-scan', 'QR scanner'),
  T('images', 'ocr', 'Image to text (OCR)'),
  T('images', 'exif', 'EXIF viewer'),
  T('text', 'case-converter', 'Case converter'),
  T('text', 'text-diff', 'Text diff'),
  T('text', 'find-replace', 'Find and replace'),
  T('text', 'markdown-editor', 'Markdown editor'),
  T('text', 'lorem-ipsum', 'Lorem ipsum'),
  T('text', 'slug-generator', 'Slug generator'),
  T('text', 'readability', 'Readability'),
  T('text', 'text-cleaner', 'Text cleaner'),
  T('text', 'line-tools', 'Line tools'),
  T('money', 'net-worth', 'Net worth'),
  T('money', 'wealth-projection', 'Wealth projection'),
  T('money', 'risk-profile', 'Risk profile'),
];
export type Tool = (typeof TOOLS)[number];

export const catOf = (c: Cat) => CATS.find((x) => x.id === c) ?? CATS[0];
export const byHref = (h: string) => TOOLS.find((t) => t.href === h);
