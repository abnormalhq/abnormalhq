import { useId, type ComponentProps } from "react";
import { InputGroup, InputGroupInput, InputGroupSuffix } from "~/components/ui/input-group";
import { cn } from "~/lib/utils";

type Props = ComponentProps<typeof InputGroupInput> & {
  domain: string;
  groupClassName?: string;
  suffixClassName?: string;
};

/** Leave room to type the name. When the domain no longer fits beside it, show it in full on the next line. */
export function MailboxNameInput({ domain, groupClassName, suffixClassName, className, ...input }: Props) {
  const suffixId = useId();
  const hint = input["aria-describedby"];
  return (
    <InputGroup size="lg" className={cn("flex-wrap", groupClassName)}>
      <InputGroupInput
        type="text"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={cn("min-h-9.5 flex-[1_1_6rem]", className)}
        {...input}
        aria-describedby={hint ? `${suffixId} ${hint}` : suffixId}
      />
      <InputGroupSuffix id={suffixId} className={cn("my-1 ml-auto max-w-[calc(100%-1rem)]", suffixClassName)}>
        <span className="min-w-0 wrap-anywhere whitespace-normal">@{domain}</span>
      </InputGroupSuffix>
    </InputGroup>
  );
}
