import { useEffect } from 'react'
import { Award, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { useProgress } from '@/stores/progress'
import { checkCertificates, getCourses } from './award'
import { courseStatus } from './courses'

const formatDate = (iso: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(iso))

/** One row per course: how close the learner is, or the certificate they hold. */
export function CertificatesSection() {
  const completed = useProgress((s) => s.completed)
  const quizScores = useProgress((s) => s.quizScores)
  const certificates = useProgress((s) => s.certificates)

  // Show what is already earned, including progress made before certificates existed or in another tab.
  useEffect(() => {
    checkCertificates()
  }, [completed, quizScores])

  return (
    <ul className="panel divide-y divide-line/[0.06]">
      {getCourses().map((course) => {
        const status = courseStatus(course, completed, quizScores)
        const earned = certificates[course.id]
        return (
          <li key={course.id}>
            <article className="group relative flex min-w-0 items-center gap-4 px-4 py-3 transition-colors hover:bg-tint/[0.04]" aria-label={`Certificate: ${course.title}`}>
              <div className="min-w-0 flex-1">
                <h3 className="flex items-center gap-2 text-sm font-medium text-paper">
                  {earned && <Award aria-hidden className="size-4 shrink-0 text-amber" />}
                  {course.title}
                </h3>
                <p className="text-xs tabular-nums text-steel-400">
                  {earned
                    ? `Earned ${formatDate(earned.earnedAt)}${status.averageScore !== null ? `, average quiz score ${status.averageScore}%` : ''}`
                    : `${status.lessonsDone} of ${status.lessonsTotal} lessons, ${status.quizzesTaken} of ${status.quizzesTotal} quizzes`}
                </p>
              </div>
              {/* The link covers the row, so the whole row opens the certificate page. */}
              <Link
                to={`/certificate/${course.id}`}
                className="inline-flex shrink-0 items-center gap-1 text-sm text-steel-300 outline-none after:absolute after:inset-0 group-hover:text-paper focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-cyan"
              >
                {earned ? 'View certificate' : 'What’s needed'}
                <ChevronRight aria-hidden className="size-4" />
              </Link>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
