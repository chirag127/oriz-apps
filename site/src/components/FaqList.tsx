import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@chirag127/oriz-shell/ui/accordion';

export interface FaqItem {
  q: string;
  a: string;
}

export default function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {items.map((f, i) => (
        <AccordionItem key={f.q} value={`q${i}`}>
          <AccordionTrigger>{f.q}</AccordionTrigger>
          <AccordionContent>{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
