import { z } from "zod";

const emptyToNull = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

export const stageEnum = z.enum([
  "LEAD",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
]);

export const priorityEnum = z.enum(["LOW", "MEDIUM", "HIGH"]);
export const contactStatusEnum = z.enum(["LEAD", "ACTIVE", "CUSTOMER", "INACTIVE"]);
export const contactSourceEnum = z.enum([
  "INBOUND",
  "OUTBOUND",
  "REFERRAL",
  "EVENT",
  "PARTNER",
]);
export const taskTypeEnum = z.enum([
  "CALL",
  "EMAIL",
  "MEETING",
  "FOLLOW_UP",
  "DEMO",
  "TODO",
]);
export const taskStatusEnum = z.enum(["OPEN", "COMPLETED"]);
export const activityTypeEnum = z.enum([
  "NOTE",
  "CALL",
  "EMAIL",
  "MEETING",
  "STAGE_CHANGE",
  "DEAL_CREATED",
  "TASK_COMPLETED",
]);

export const companySchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(160),
  domain: emptyToNull,
  industry: emptyToNull,
  size: emptyToNull,
  website: emptyToNull,
  phone: emptyToNull,
  address: emptyToNull,
  annualRevenue: z.coerce.number().min(0).nullable().optional(),
  notes: emptyToNull,
});

export const companyUpdateSchema = companySchema.partial();

export const contactSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  email: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.string().email("Invalid email").nullable())
    .optional()
    .nullable(),
  phone: emptyToNull,
  jobTitle: emptyToNull,
  location: emptyToNull,
  linkedinUrl: emptyToNull,
  tags: emptyToNull,
  status: contactStatusEnum.default("LEAD"),
  source: contactSourceEnum.default("INBOUND"),
  notes: emptyToNull,
  companyId: emptyToNull,
});

export const contactUpdateSchema = contactSchema.partial();

export const dealSchema = z.object({
  title: z.string().trim().min(1, "Deal title is required").max(200),
  value: z.coerce.number().min(0, "Value must be positive").default(0),
  currency: z.string().trim().default("INR"),
  stage: stageEnum.default("LEAD"),
  probability: z.coerce.number().int().min(0).max(100).optional(),
  expectedCloseDate: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  priority: priorityEnum.default("MEDIUM"),
  owner: z.string().trim().min(1).default("Alex Morgan"),
  nextStep: emptyToNull,
  lostReason: emptyToNull,
  tags: emptyToNull,
  description: emptyToNull,
  companyId: emptyToNull,
  contactId: emptyToNull,
});

export const dealUpdateSchema = dealSchema.partial();

export const dealStageSchema = z.object({
  stage: stageEnum,
  position: z.coerce.number().int().min(0).optional(),
  lostReason: emptyToNull,
});

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(200),
  description: emptyToNull,
  type: taskTypeEnum.default("FOLLOW_UP"),
  priority: priorityEnum.default("MEDIUM"),
  status: taskStatusEnum.default("OPEN"),
  dueDate: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  owner: z.string().trim().min(1).default("Alex Morgan"),
  companyId: emptyToNull,
  contactId: emptyToNull,
  dealId: emptyToNull,
});

export const taskUpdateSchema = taskSchema.partial();

export const activitySchema = z.object({
  type: activityTypeEnum.default("NOTE"),
  title: z.string().trim().min(1, "Summary is required").max(200),
  body: emptyToNull,
  author: z.string().trim().min(1).default("Alex Morgan"),
  companyId: emptyToNull,
  contactId: emptyToNull,
  dealId: emptyToNull,
});

export const templateCategoryEnum = z.enum([
  "OUTREACH",
  "FOLLOW_UP",
  "PROPOSAL",
  "CLOSING",
  "ONBOARDING",
]);

export const emailTemplateSchema = z.object({
  name: z.string().trim().min(1, "Template name is required").max(120),
  subject: z.string().trim().min(1, "Subject is required").max(240),
  body: z.string().trim().min(1, "Body is required").max(5000),
  category: templateCategoryEnum.default("FOLLOW_UP"),
});

export const emailTemplateUpdateSchema = emailTemplateSchema.partial();

export const settingsUpdateSchema = z.object({
  workspaceName: z.string().trim().min(1).max(80).optional(),
  companyName: z.string().trim().min(1).max(120).optional(),
  monthlyQuota: z.coerce.number().min(0).optional(),
  quarterlyQuota: z.coerce.number().min(0).optional(),
  defaultOwner: z.string().trim().min(1).max(80).optional(),
});
