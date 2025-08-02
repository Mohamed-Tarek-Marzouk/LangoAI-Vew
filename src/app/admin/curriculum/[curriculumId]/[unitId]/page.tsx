/**
 * @fileOverview This page redirects from the old singular lesson path to the new plural path.
 * The new path includes a `/units/` segment for clarity.
 */
import { redirect } from 'next/navigation';

export default function RedirectToPluralLessonsPage({ params }: { params: { curriculumId: string, unitId: string } }) {
    redirect(`/admin/curriculums/${params.curriculumId}/units/${params.unitId}`);
}
