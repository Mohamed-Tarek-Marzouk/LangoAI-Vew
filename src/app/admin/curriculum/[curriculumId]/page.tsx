/**
 * @fileOverview This page redirects from the old singular curriculum path to the new plural path.
 */
import { redirect } from 'next/navigation';

export default function RedirectToPluralCurriculumPage({ params }: { params: { curriculumId: string } }) {
    redirect(`/admin/curriculums/${params.curriculumId}`);
}
