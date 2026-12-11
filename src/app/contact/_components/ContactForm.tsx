"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  Clock,
  GraduationCap,
  Handshake,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ctaButtonVariants } from "@/components/marketing";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useCtaTracking } from "@/components/analytics/use-cta-tracking";
import {
  createContactSchema,
  INQUIRY_TYPES,
  normalizeInquiryType,
  type ContactFormInput,
  type ContactFormValues,
  type InquiryType,
} from "../contact.schema";

const REDIRECT_DELAY_MS = 100;
const MESSAGE_MAX_LENGTH = 2000;

const INQUIRY_TYPE_ICONS: Record<InquiryType, LucideIcon> = {
  student_support: GraduationCap,
  partnership: Handshake,
  sponsorship: Building2,
  general: Mail,
};

const FIELD_CONTROL_BASE_CLASS =
  "w-full rounded-xl border-slate-200/90 bg-slate-50/75 text-base text-foreground shadow-none transition-[border-color,background-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-slate-300 focus-visible:border-[var(--color-hero-blue)] focus-visible:bg-background focus-visible:ring-4 focus-visible:ring-[var(--color-hero-blue)]/15 aria-invalid:border-destructive aria-invalid:bg-destructive/[0.03] aria-invalid:ring-4 aria-invalid:ring-destructive/15 md:text-[15px] dark:border-white/12 dark:bg-white/[0.03] dark:hover:border-white/25 dark:focus-visible:border-sky-400 dark:focus-visible:bg-white/[0.05] dark:focus-visible:ring-sky-400/15";

const FIELD_INPUT_CLASS = cn(FIELD_CONTROL_BASE_CLASS, "h-12 px-4 ps-11");

const FIELD_LABEL_CLASS =
  "text-sm font-semibold text-[var(--color-hero-heading)] dark:text-slate-200";

function FieldErrorMessage({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;

  return (
    <FieldError
      id={id}
      match
      className="mt-1 flex items-center gap-1.5 text-xs font-medium text-destructive"
    >
      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </FieldError>
  );
}

async function persistContactResponse(
  values: ContactFormValues,
): Promise<void> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  if (!response.ok) {
    throw new Error("Failed to persist contact message");
  }
}

export default function ContactForm() {
  const t = useTranslations("contact.form");
  const router = useRouter();
  const searchParams = useSearchParams();
  const trackCta = useCtaTracking();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const firstNameInputRef = useRef<HTMLInputElement | null>(null);

  const paramType = searchParams.get("type") ?? searchParams.get("inquiry");
  const resolvedType = normalizeInquiryType(paramType);

  const contactSchema = useMemo(
    () =>
      createContactSchema({
        firstNameRequired: t("validation.firstNameRequired"),
        firstNameMax: t("validation.firstNameMax"),
        lastNameRequired: t("validation.lastNameRequired"),
        lastNameMax: t("validation.lastNameMax"),
        emailInvalid: t("validation.emailInvalid"),
        phoneNumberMax: t("validation.phoneNumberMax"),
        messageMin: t("validation.messageMin"),
        messageMax: t("validation.messageMax"),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      inquiryType: resolvedType,
      message: "",
    },
  });

  const selectedInquiryType: InquiryType =
    useWatch({ control, name: "inquiryType" }) ?? "general";
  const messageValue = useWatch({ control, name: "message" }) ?? "";
  const messageLength = messageValue.length;

  useEffect(() => {
    if (!paramType) return;
    setValue("inquiryType", resolvedType);
    if (window.location.hash === "#contact-form") {
      firstNameInputRef.current?.focus();
    }
  }, [paramType, resolvedType, setValue]);

  const { ref: firstNameRegisterRef, ...firstNameField } =
    register("firstName");

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await persistContactResponse(values);
      trackCta({
        ctaId: "contact_submit",
        ctaLabel: values.inquiryType,
        ctaPlacement: "contact_form",
      });
      reset({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        inquiryType: values.inquiryType,
        message: "",
      });
      setIsRedirecting(true);
      toast.success(t(`toast.successByType.${values.inquiryType}`));

      window.setTimeout(() => {
        router.replace(ROUTES.HOME);
      }, REDIRECT_DELAY_MS);
    } catch {
      toast.error(t("toast.error"));
    }
  };

  const isBusy = isSubmitting || isRedirecting;

  return (
    <Card
      id="contact-form"
      className="scroll-mt-24 gap-0 overflow-hidden rounded-3xl border border-slate-200/85 bg-white/95 py-0 shadow-[0_24px_64px_-24px_rgba(26,43,73,0.14),0_4px_16px_-6px_rgba(26,43,73,0.06)] ring-0 backdrop-blur-sm dark:border-white/10 dark:bg-card/95 dark:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.65)]"
    >
      <div
        aria-hidden="true"
        className="h-1 w-full bg-[linear-gradient(90deg,var(--color-hero-blue)_0%,#2563eb_55%,var(--color-hero-orange)_100%)]"
      />

      <CardHeader className="border-b border-slate-200/70 bg-gradient-to-b from-[var(--color-hero-blue)]/[0.045] to-transparent px-6 py-7 sm:px-10 sm:py-8 [.border-b]:pb-7 sm:[.border-b]:pb-8 dark:border-white/10 dark:from-[var(--color-hero-blue)]/[0.08]">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col items-start gap-2.5">
            <span className="inline-flex items-center rounded-full border border-[var(--color-hero-blue)]/25 bg-[var(--color-hero-blue)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-hero-blue-text)] dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300">
              {t("eyebrow")}
            </span>
            <CardTitle
              id="contact-form-heading"
              className="font-display text-2xl font-bold tracking-tight text-[var(--color-hero-heading)] sm:text-3xl dark:text-white"
            >
              {t("title")}
            </CardTitle>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          <div className="sx-glass-pill inline-flex shrink-0 items-center gap-2 self-start rounded-full px-3.5 py-2 text-xs font-medium text-[var(--color-hero-heading)] dark:text-slate-200">
            <Clock
              className="size-3.5 text-[var(--color-hero-blue)]"
              aria-hidden="true"
            />
            <span>{t("responseTime")}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-6 py-7 sm:px-10 sm:py-9">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid gap-6"
          noValidate
          aria-label={t("ariaLabel")}
        >
          <fieldset className="flex flex-col gap-3">
            <legend className={FIELD_LABEL_CLASS}>
              {t("inquiryTypeLabel")}
            </legend>
            <div
              role="radiogroup"
              aria-label={t("inquiryTypeLabel")}
              className="grid grid-cols-2 gap-3 sm:grid-cols-4"
            >
              {INQUIRY_TYPES.map((type) => {
                const isSelected = selectedInquiryType === type;
                const Icon = INQUIRY_TYPE_ICONS[type];

                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isBusy}
                    onClick={() => {
                      setValue("inquiryType", type);
                      trackCta({
                        ctaId: "contact_channel_select",
                        ctaLabel: type,
                        ctaPlacement: "contact_form_selector",
                      });
                    }}
                    className={cn(
                      "group/type relative flex min-h-[84px] cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-3.5 text-start transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 sm:p-4",
                      isSelected
                        ? "border-[var(--color-hero-blue)] bg-[var(--color-hero-blue)]/[0.08] text-[var(--color-hero-heading)] shadow-[0_10px_24px_-12px_rgba(51,153,204,0.45)] ring-1 ring-[var(--color-hero-blue)]/30 dark:border-sky-400/70 dark:bg-sky-400/12 dark:text-white dark:ring-sky-400/30"
                        : "border-slate-200/90 bg-slate-50/70 text-muted-foreground hover:border-[var(--color-hero-blue)]/40 hover:bg-[var(--color-hero-blue)]/[0.035] hover:text-foreground dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-sky-400/35 dark:hover:bg-white/[0.05]",
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex size-8 items-center justify-center rounded-xl transition-colors",
                          isSelected
                            ? "bg-[var(--color-hero-blue)] text-white shadow-xs"
                            : "bg-background text-muted-foreground ring-1 ring-slate-200/80 group-hover/type:text-[var(--color-hero-blue)] dark:bg-white/5 dark:ring-white/10 dark:group-hover/type:text-sky-300",
                        )}
                        aria-hidden="true"
                      >
                        <Icon className="size-4" />
                      </span>

                      <span
                        className={cn(
                          "inline-flex size-4 shrink-0 items-center justify-center rounded-full border transition-all",
                          isSelected
                            ? "border-[var(--color-hero-blue)] bg-[var(--color-hero-blue)] text-white"
                            : "border-slate-300/90 bg-transparent dark:border-white/20",
                        )}
                        aria-hidden="true"
                      >
                        {isSelected ? <Check className="size-2.5 stroke-[3]" /> : null}
                      </span>
                    </div>

                    <span
                      className={cn(
                        "text-[13px] font-semibold leading-snug sm:text-sm",
                        isSelected
                          ? "text-[var(--color-hero-heading)] dark:text-white"
                          : "text-foreground/85",
                      )}
                    >
                      {t(`types.${type}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field className="w-full">
              <FieldLabel htmlFor="firstName" className={FIELD_LABEL_CLASS}>
                {t("fields.firstName.label")}
              </FieldLabel>
              <FieldContent className="w-full">
                <div className="group/input relative w-full">
                  <User
                    className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-muted-foreground/70 transition-colors group-focus-within/input:text-[var(--color-hero-blue)]"
                    aria-hidden="true"
                  />
                  <Input
                    id="firstName"
                    autoComplete="given-name"
                    placeholder={t("fields.firstName.placeholder")}
                    aria-invalid={errors.firstName ? true : undefined}
                    aria-describedby={
                      errors.firstName ? "firstName-error" : undefined
                    }
                    disabled={isBusy}
                    className={FIELD_INPUT_CLASS}
                    {...firstNameField}
                    ref={(node) => {
                      firstNameRegisterRef(node);
                      firstNameInputRef.current = node;
                    }}
                  />
                </div>
                <FieldErrorMessage
                  id="firstName-error"
                  message={errors.firstName?.message}
                />
              </FieldContent>
            </Field>

            <Field className="w-full">
              <FieldLabel htmlFor="lastName" className={FIELD_LABEL_CLASS}>
                {t("fields.lastName.label")}
              </FieldLabel>
              <FieldContent className="w-full">
                <div className="group/input relative w-full">
                  <User
                    className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-muted-foreground/70 transition-colors group-focus-within/input:text-[var(--color-hero-blue)]"
                    aria-hidden="true"
                  />
                  <Input
                    id="lastName"
                    autoComplete="family-name"
                    placeholder={t("fields.lastName.placeholder")}
                    aria-invalid={errors.lastName ? true : undefined}
                    aria-describedby={
                      errors.lastName ? "lastName-error" : undefined
                    }
                    disabled={isBusy}
                    className={FIELD_INPUT_CLASS}
                    {...register("lastName")}
                  />
                </div>
                <FieldErrorMessage
                  id="lastName-error"
                  message={errors.lastName?.message}
                />
              </FieldContent>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field className="w-full">
              <FieldLabel htmlFor="email" className={FIELD_LABEL_CLASS}>
                {t("fields.email.label")}
              </FieldLabel>
              <FieldContent className="w-full">
                <div className="group/input relative w-full">
                  <Mail
                    className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-muted-foreground/70 transition-colors group-focus-within/input:text-[var(--color-hero-blue)]"
                    aria-hidden="true"
                  />
                  <Input
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    dir="ltr"
                    placeholder={t("fields.email.placeholder")}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    disabled={isBusy}
                    className={cn(FIELD_INPUT_CLASS, "rtl:text-right")}
                    {...register("email")}
                  />
                </div>
                <FieldErrorMessage
                  id="email-error"
                  message={errors.email?.message}
                />
              </FieldContent>
            </Field>

            <Field className="w-full">
              <FieldLabel htmlFor="phoneNumber" className={FIELD_LABEL_CLASS}>
                {t("fields.phoneNumber.label")}
              </FieldLabel>
              <FieldContent className="w-full">
                <div className="group/input relative w-full">
                  <Phone
                    className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-muted-foreground/70 transition-colors group-focus-within/input:text-[var(--color-hero-blue)]"
                    aria-hidden="true"
                  />
                  <Input
                    id="phoneNumber"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder={t("fields.phoneNumber.placeholder")}
                    aria-invalid={errors.phoneNumber ? true : undefined}
                    aria-describedby={
                      errors.phoneNumber ? "phoneNumber-error" : undefined
                    }
                    disabled={isBusy}
                    className={cn(FIELD_INPUT_CLASS, "rtl:text-right")}
                    {...register("phoneNumber")}
                  />
                </div>
                <FieldErrorMessage
                  id="phoneNumber-error"
                  message={errors.phoneNumber?.message}
                />
              </FieldContent>
            </Field>
          </div>

          <Field className="w-full min-w-0">
            <div className="flex w-full items-baseline justify-between gap-2">
              <FieldLabel htmlFor="message" className={FIELD_LABEL_CLASS}>
                {t("fields.message.label")}
              </FieldLabel>
              <span
                className={cn(
                  "text-xs tabular-nums",
                  messageLength > MESSAGE_MAX_LENGTH
                    ? "font-medium text-destructive"
                    : "text-muted-foreground",
                )}
              >
                {messageLength} / {MESSAGE_MAX_LENGTH}
              </span>
            </div>
            <FieldContent className="w-full min-w-0">
              <Textarea
                id="message"
                rows={6}
                placeholder={t("fields.message.placeholder")}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? "message-error" : undefined}
                disabled={isBusy}
                className={cn(
                  FIELD_CONTROL_BASE_CLASS,
                  "min-h-[152px] max-h-72 resize-y px-4 py-3.5 leading-relaxed",
                )}
                {...register("message")}
              />
              <FieldErrorMessage
                id="message-error"
                message={errors.message?.message}
              />
            </FieldContent>
          </Field>

          <div className="mt-1 flex flex-col-reverse gap-4 border-t border-slate-200/70 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
            <p className="inline-flex items-center gap-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              <ShieldCheck
                className="size-4 shrink-0 text-[var(--color-hero-blue)]"
                aria-hidden="true"
              />
              <span>{t("privacyNote")}</span>
            </p>

            <button
              type="submit"
              disabled={isBusy}
              className={cn(
                ctaButtonVariants({ intent: "primary", surface: "light" }),
                "cursor-pointer sm:min-w-48 disabled:pointer-events-none disabled:opacity-60",
              )}
            >
              {isBusy ? (
                <>
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>{t("submit.submitting")}</span>
                </>
              ) : (
                <>
                  <span>{t("submit.idle")}</span>
                  <ArrowRight
                    className="size-4 transition-transform duration-150 ease-[var(--ease-ui)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
