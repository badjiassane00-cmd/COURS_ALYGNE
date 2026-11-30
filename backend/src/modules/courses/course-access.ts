import type { UserRole } from '../users/user.model.js'
import { ForbiddenError } from '../../shared/errors.js'
import type { Course } from './course.model.js'

export function assertCanManageCourse(
  course: Pick<Course, 'createdBy'>,
  actorId: string,
  actorRole: UserRole,
): void {
  if (actorRole !== 'admin' && course.createdBy !== actorId) {
    throw new ForbiddenError(
      'Seul le professeur créateur ou un administrateur peut gérer ce cours.',
    )
  }
}
