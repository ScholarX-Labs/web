"use client";

import { useState } from "react";
import { AlertCircle, ExternalLink, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RESOURCE_TYPE_META } from "@/components/courses/resource-type-meta";
import {
  LESSON_RESOURCE_TYPES,
  type AdminLessonResourceDto,
  type CreateLessonResourceInput,
  type LessonResourceType,
} from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";
import {
  MAX_RESOURCE_DESCRIPTION_LENGTH,
  MAX_RESOURCE_TITLE_LENGTH,
  isGoogleDriveOrDocsUrl,
  suggestResourceTypeFromUrl,
  validatePublicHttpsUrl,
} from "@/domain/courses/lesson-resources/models/lesson-resource.schemas";

interface LessonResourceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingResource: AdminLessonResourceDto | null;
  isSubmitting: boolean;
  onSubmit: (payload: CreateLessonResourceInput) => Promise<void>;
}

interface LessonResourceFormBodyProps {
  editingResource: AdminLessonResourceDto | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateLessonResourceInput) => Promise<void>;
}

function LessonResourceFormBody({
  editingResource,
  isSubmitting,
  onCancel,
  onSubmit,
}: LessonResourceFormBodyProps) {
  const [title, setTitle] = useState(editingResource?.title ?? "");
  const [type, setType] = useState<LessonResourceType>(
    editingResource?.type ?? "link",
  );
  const [url, setUrl] = useState(editingResource?.url ?? "");
  const [description, setDescription] = useState(
    editingResource?.description ?? "",
  );
  const [hasCustomType, setHasCustomType] = useState(Boolean(editingResource));
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl);
    if (validationError) setValidationError(null);

    if (!hasCustomType) {
      const suggested = suggestResourceTypeFromUrl(nextUrl);
      if (suggested) setType(suggested);
    }
  };

  const trimmedUrl = url.trim();
  const urlCheck = trimmedUrl
    ? validatePublicHttpsUrl(trimmedUrl)
    : { valid: false };
  const showDriveHint = Boolean(trimmedUrl && isGoogleDriveOrDocsUrl(trimmedUrl));

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError("Title is required.");
      return;
    }

    const checked = validatePublicHttpsUrl(trimmedUrl);
    if (!checked.valid) {
      setValidationError(checked.reason ?? "Enter a valid https:// URL.");
      return;
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length > MAX_RESOURCE_DESCRIPTION_LENGTH) {
      setValidationError(
        `Description must be ${MAX_RESOURCE_DESCRIPTION_LENGTH} characters or fewer.`,
      );
      return;
    }

    setValidationError(null);
    await onSubmit({
      title: trimmedTitle,
      type,
      url: trimmedUrl,
      description: trimmedDescription.length > 0 ? trimmedDescription : null,
    });
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col flex-1">
      <div className="px-6 py-5 space-y-5 overflow-y-auto">
        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="resource-url" className="text-slate-700 font-medium">
              External URL (https://)
            </Label>
            {urlCheck.valid && (
              <a
                href={trimmedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                <span>Test Link</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            )}
          </div>
          <Input
            id="resource-url"
            type="url"
            required
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
            className="bg-white"
          />
          {showDriveHint && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-800">
              <Info className="size-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Google Drive/Docs link detected. Verify sharing permissions are set to{" "}
                <strong>Anyone with the link can view</strong> before publishing.
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="resource-title" className="text-slate-700 font-medium">
              Title
            </Label>
            <Input
              id="resource-title"
              required
              maxLength={MAX_RESOURCE_TITLE_LENGTH}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g., Week 1 Slide Deck"
              className="bg-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resource-type" className="text-slate-700 font-medium">
              Type
            </Label>
            <Select
              value={type}
              onValueChange={(value: LessonResourceType) => {
                setType(value);
                setHasCustomType(true);
              }}
            >
              <SelectTrigger id="resource-type" className="bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LESSON_RESOURCE_TYPES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {RESOURCE_TYPE_META[item].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="resource-description"
              className="text-slate-700 font-medium"
            >
              Description (Optional)
            </Label>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {description.length}/{MAX_RESOURCE_DESCRIPTION_LENGTH}
            </span>
          </div>
          <Textarea
            id="resource-description"
            rows={3}
            maxLength={MAX_RESOURCE_DESCRIPTION_LENGTH}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief context for learners (e.g., Annotated checklist to complete alongside the video)."
            className="bg-white resize-none"
          />
        </div>
      </div>

      <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/80 flex justify-end gap-2.5 mt-auto rounded-b-2xl">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || !title.trim() || !trimmedUrl}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {isSubmitting && <Loader2 className="size-4 mr-2 animate-spin" />}
          {editingResource ? "Save Resource" : "Add Resource"}
        </Button>
      </div>
    </form>
  );
}

export function LessonResourceFormDialog({
  open,
  onOpenChange,
  editingResource,
  isSubmitting,
  onSubmit,
}: LessonResourceFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[88vh] overflow-y-auto bg-white/95 backdrop-blur-xl border border-slate-200 shadow-2xl p-0 flex flex-col rounded-2xl">
        <DialogHeader className="px-6 py-5 border-b border-slate-100 bg-slate-50/70">
          <DialogTitle className="text-lg font-bold tracking-tight text-slate-900">
            {editingResource ? "Edit Lesson Resource" : "Add Lesson Resource"}
          </DialogTitle>
        </DialogHeader>

        {open && (
          <LessonResourceFormBody
            key={editingResource?.id ?? "new"}
            editingResource={editingResource}
            isSubmitting={isSubmitting}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
