// Reusable form fields that let users either type information into a text box or select an option from a dropdown,

import { ChevronDown } from "lucide-react";
import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

const control =
  "w-full rounded-xl border border-sand bg-soft-beige px-5 py-3 text-base text-dark-text placeholder:text-muted-grey outline-none focus:border-forest-green focus:bg-surface focus:ring-2 focus:ring-forest-green/20";

type Base = { id: string; label: string };

export function TextField({ id, label, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xl text-dark-text">{label}</label>
      <input id={id} name={id} className={control} {...props} />
    </div>
  );
}

type Option = { value: string; label: string };

export function SelectField({
  id, label, options, placeholder = "Select an option", ...props
}: Base & { options: Option[]; placeholder?: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xl text-dark-text">{label}</label>
      <div className="relative">
        <select id={id} name={id} className={`${control} appearance-none pr-12`} {...props}>
          <option value="" disabled={props.required}>{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-dark-text" />
      </div>
    </div>
  );
}