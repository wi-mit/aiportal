"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTranslations } from "next-intl";
import type { FaqAccordionProps } from "./types";

export default function FaqAccordion({ itemIds }: FaqAccordionProps) {
  const t = useTranslations("support.faq");

  return (
    <Accordion defaultValue={[itemIds[0]]}>
      {itemIds.map((id) => (
        <AccordionItem key={id} value={id}>
          <AccordionTrigger className="text-base font-medium hover:no-underline">
            {t(`items.${id}.q`)}
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground-sm leading-6">
            <p>{t(`items.${id}.a`)}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
