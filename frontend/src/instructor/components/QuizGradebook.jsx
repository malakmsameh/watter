import { renderPagination } from '../../components/Pagination'

export default function QuizGradebook({ grades, pages, loading, error, onPageChange, onRefresh, disabled, t, i18n }) {
  const formatDate = (value) => value ? new Date(value).toLocaleString(i18n.language === 'ar' ? 'ar' : 'en', { dateStyle: 'short', timeStyle: 'short' }) : '—'
  return <section className="compact-form quiz-gradebook" id="quiz-gradebook">
    <div className="section-heading"><h4>{t('quizGradebook')}</h4><button className="button button-outline" type="button" disabled={loading || disabled} onClick={onRefresh}>{t('refresh')}</button></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {loading ? <p className="muted-note" role="status">{t('loadingRecords')}</p> : !error && (grades.length === 0 ? <p className="muted-note">{t('quizNoAttempts')}</p> : <div className="table-wrap"><table className="dashboard-table quiz-grade-table"><thead><tr>
      <th scope="col">{t('student')}</th><th scope="col">{t('quizAttempt')}</th><th scope="col">{t('quizScore')}</th><th scope="col">{t('quizPercentage')}</th><th scope="col">{t('quizResult')}</th><th scope="col">{t('quizAttemptStatus')}</th><th scope="col">{t('quizStarted')}</th><th scope="col">{t('quizSubmitted')}</th>
    </tr></thead><tbody>{grades.map((attempt) => <tr key={attempt.id}>
      <td>{attempt.student?.name ?? `#${attempt.user_id}`}</td><td>{attempt.attempt_number}</td><td>{attempt.score == null ? '—' : `${attempt.score} / ${attempt.total_marks}`}</td><td>{attempt.percentage == null ? '—' : `${attempt.percentage}%`}</td><td>{attempt.passed == null ? '—' : t(attempt.passed ? 'quizPassed' : 'quizFailed')}</td><td>{t(`quizAttempt_${attempt.status}`, { defaultValue: attempt.status })}</td><td>{formatDate(attempt.started_at)}</td><td>{formatDate(attempt.submitted_at)}</td>
    </tr>)}</tbody></table></div>)}
    {!error && renderPagination(pages.current_page, pages.last_page, pages.total, onPageChange, t)}
  </section>
}
