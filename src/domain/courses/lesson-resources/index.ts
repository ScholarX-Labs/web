export { createLessonResourcesService } from "./lesson-resources.factory";
export {
  EnrollmentRequiredError,
  InvalidReorderSetError,
  LessonNotFoundError,
  LessonResourceError,
  ResourceNotFoundError,
  isLessonResourceError,
} from "./application/lesson-resource.errors";
export type { LessonResourceErrorCode } from "./application/lesson-resource.errors";
export {
  LESSON_RESOURCE_TYPES,
  type AdminLessonResourceDto,
  type AdminLessonResourceListResult,
  type AdminMutationContext,
  type CreateLessonResourceInput,
  type LearnerLessonResourceViewModel,
  type LessonResourceType,
  type LessonResourcesService,
  type OpenLearnerResourceInput,
  type OpenLearnerResourceResult,
  type UpdateLessonResourceInput,
} from "./contracts/lesson-resource.types";
export {
  MAX_RESOURCE_DESCRIPTION_LENGTH,
  MAX_RESOURCE_TITLE_LENGTH,
  MAX_RESOURCE_URL_LENGTH,
  createLessonResourceSchema,
  extractDestinationHost,
  isGoogleDriveOrDocsUrl,
  reorderLessonResourcesSchema,
  suggestResourceTypeFromUrl,
  updateLessonResourceSchema,
  validatePublicHttpsUrl,
} from "./models/lesson-resource.schemas";
