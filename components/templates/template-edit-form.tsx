"use client"

import { TemplateForm } from "./template-form"

export function TemplateEditForm({ templateId }: { templateId: string }) {
  return <TemplateForm mode="edit" templateId={templateId} />
}
