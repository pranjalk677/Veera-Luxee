import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  validateConsultationForm,
  type ConsultationFormErrors,
  type ConsultationFormValues,
} from "../utils/gallery";

interface ContactSectionProps {
  prefillProject?: {
    propertyType: string;
    requirements: string;
  } | null;
}

interface SubmissionReceipt {
  referenceId: string;
  summary: {
    name: string;
    email: string;
    location: string;
    propertyType: string;
    budgetRange: string;
  };
}

const PROPERTY_TYPES = [
  "Luxury Residence",
  "Luxury Apartment & Penthouse",
  "Commercial & Corporate Interior",
  "Premium Kitchen & Dining",
  "Renovation & Transformation",
];

const BUDGET_RANGES = [
  "$150k - $300k",
  "$300k - $600k",
  "$600k - $1.2M",
  "$1.2M+",
];

const INITIAL_VALUES: ConsultationFormValues = {
  name: "",
  email: "",
  phone: "",
  location: "",
  propertyType: "",
  requirements: "",
  budgetRange: "",
};

export function ContactSection({ prefillProject }: ContactSectionProps) {
  const [values, setValues] = useState<ConsultationFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ConsultationFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    if (!prefillProject) return;
    setReceipt(null);
    setValues((prev) => ({
      ...prev,
      propertyType: prefillProject.propertyType,
      requirements: prefillProject.requirements,
    }));
  }, [prefillProject]);

  const updateField = <K extends keyof ConsultationFormValues>(
    field: K,
    value: ConsultationFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateConsultationForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit your consultation.");
      }
      setReceipt({
        referenceId: data.referenceId,
        summary: data.summary,
      });
      setValues(INITIAL_VALUES);
      setErrors({});
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit consultation request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-white/10 bg-[#0D0D0F] py-20 text-[#F5F2EC] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#C9A46C] uppercase">
              09 · Contact
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.1rem,3.6vw,3.15rem)] font-normal leading-[1.12] tracking-tight text-[#F5F2EC]">
              Begin Your Design Journey.
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[#B8B1A6]">
              Share the location, architectural character, and aspirations for
              your space. Our senior directors review every brief personally
              within 48 hours.
            </p>

            <dl className="mt-10 space-y-5 border-t border-white/10 pt-8 text-sm">
              <div>
                <dt className="text-xs font-medium tracking-wider text-[#8E877D] uppercase">
                  Studio Inquiries
                </dt>
                <dd className="mt-1 text-[#EAE4DA]">
                  commissions@veraluxestudio.com
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wider text-[#8E877D] uppercase">
                  Design Studios
                </dt>
                <dd className="mt-1 text-[#EAE4DA]">
                  London · Milan · Zurich · New York
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            {receipt ? (
              <div
                data-testid="consultation-confirmation"
                className="border border-[#C9A46C]/45 bg-[#141417] p-8 md:p-10"
              >
                <div className="flex items-center gap-3 text-[#C9A46C]">
                  <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase">
                    Consultation Request Confirmed
                  </p>
                </div>

                <h3 className="mt-4 font-serif text-3xl text-[#F5F2EC]">
                  Thank you, {receipt.summary.name}.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#C2BBB0]">
                  Your architectural brief has been logged under reference{" "}
                  <span className="font-mono text-[#C9A46C]">
                    {receipt.referenceId}
                  </span>
                  . A studio director will contact you at{" "}
                  <span className="text-[#F5F2EC]">{receipt.summary.email}</span>.
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-[#8E877D] uppercase">Location</dt>
                    <dd className="mt-1 text-sm text-[#EAE4DA]">
                      {receipt.summary.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8E877D] uppercase">Property</dt>
                    <dd className="mt-1 text-sm text-[#EAE4DA]">
                      {receipt.summary.propertyType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8E877D] uppercase">Budget Range</dt>
                    <dd className="mt-1 text-sm text-[#EAE4DA]">
                      {receipt.summary.budgetRange}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="mt-8 inline-flex min-h-[44px] items-center justify-center border border-white/20 px-6 py-2.5 text-xs font-semibold tracking-wider text-[#F5F2EC] uppercase transition-colors hover:border-[#C9A46C] hover:text-[#C9A46C]"
                >
                  Submit Another Brief
                </button>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={handleSubmit}
                className="border border-white/10 bg-[#141417] p-6 md:p-10"
              >
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Your Name */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium tracking-wider text-[#D0C9BE] uppercase"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={values.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="Alexandra Sterling"
                      aria-invalid={Boolean(errors.name)}
                      className="mt-2 min-h-[44px] w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-sm text-[#F5F2EC] placeholder:text-[#6E685F] focus:border-[#C9A46C] focus:outline-none"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium tracking-wider text-[#D0C9BE] uppercase"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={values.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="alexandra@domain.com"
                      aria-invalid={Boolean(errors.email)}
                      className="mt-2 min-h-[44px] w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-sm text-[#F5F2EC] placeholder:text-[#6E685F] focus:border-[#C9A46C] focus:outline-none"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Contact Number */}
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-medium tracking-wider text-[#D0C9BE] uppercase"
                    >
                      Contact Number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={values.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="+44 20 7946 0821"
                      aria-invalid={Boolean(errors.phone)}
                      className="mt-2 min-h-[44px] w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-sm text-[#F5F2EC] placeholder:text-[#6E685F] focus:border-[#C9A46C] focus:outline-none"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Project Location */}
                  <div>
                    <label
                      htmlFor="contact-location"
                      className="block text-xs font-medium tracking-wider text-[#D0C9BE] uppercase"
                    >
                      Project Location
                    </label>
                    <input
                      id="contact-location"
                      type="text"
                      required
                      value={values.location}
                      onChange={(e) => updateField("location", e.target.value)}
                      placeholder="Mayfair, London"
                      aria-invalid={Boolean(errors.location)}
                      className="mt-2 min-h-[44px] w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-sm text-[#F5F2EC] placeholder:text-[#6E685F] focus:border-[#C9A46C] focus:outline-none"
                    />
                    {errors.location && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.location}
                      </p>
                    )}
                  </div>

                  {/* Type of Property */}
                  <div>
                    <label
                      htmlFor="contact-property-type"
                      className="block text-xs font-medium tracking-wider text-[#D0C9BE] uppercase"
                    >
                      Type of Property
                    </label>
                    <select
                      id="contact-property-type"
                      required
                      value={values.propertyType}
                      onChange={(e) =>
                        updateField("propertyType", e.target.value)
                      }
                      aria-invalid={Boolean(errors.propertyType)}
                      className="mt-2 min-h-[44px] w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                    >
                      <option value="">Select property discipline</option>
                      {PROPERTY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.propertyType && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.propertyType}
                      </p>
                    )}
                  </div>

                  {/* Estimated Budget Range */}
                  <div>
                    <label
                      htmlFor="contact-budget"
                      className="block text-xs font-medium tracking-wider text-[#D0C9BE] uppercase"
                    >
                      Estimated Budget Range
                    </label>
                    <select
                      id="contact-budget"
                      required
                      value={values.budgetRange}
                      onChange={(e) =>
                        updateField("budgetRange", e.target.value)
                      }
                      aria-invalid={Boolean(errors.budgetRange)}
                      className="mt-2 min-h-[44px] w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-sm text-[#F5F2EC] focus:border-[#C9A46C] focus:outline-none"
                    >
                      <option value="">Select investment range</option>
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                    {errors.budgetRange && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.budgetRange}
                      </p>
                    )}
                  </div>

                  {/* Project Requirements */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact-requirements"
                      className="block text-xs font-medium tracking-wider text-[#D0C9BE] uppercase"
                    >
                      Project Requirements
                    </label>
                    <textarea
                      id="contact-requirements"
                      rows={4}
                      required
                      value={values.requirements}
                      onChange={(e) =>
                        updateField("requirements", e.target.value)
                      }
                      placeholder="Describe spatial scope, approximate square footage, desired timeline, and architectural preferences..."
                      aria-invalid={Boolean(errors.requirements)}
                      className="mt-2 w-full border border-white/15 bg-[#0A0A0B] p-3.5 text-sm text-[#F5F2EC] placeholder:text-[#6E685F] focus:border-[#C9A46C] focus:outline-none"
                    />
                    {errors.requirements && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.requirements}
                      </p>
                    )}
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="mt-4 border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200"
                  >
                    {submitError}
                  </p>
                )}

                <div className="mt-8">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#C9A46C] px-8 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#D9B882] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46C] sm:w-auto"
                  >
                    {submitting && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    Request a Consultation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
