export const questionTypes = ['multiple_choice', 'true_false', 'short_answer']
export const option = (option_text = '', is_correct = false) => ({ option_text, is_correct })
export const blankQuestion = () => ({
  question_text: '', question_type: 'multiple_choice', difficulty: 'medium',
  marks: 1, explanation: '', options: [option('', true), option()],
})
export const questionBody = (question) => ({
  question_text: question.question_text.trim(),
  question_type: question.question_type,
  difficulty: question.difficulty || 'medium',
  marks: Number(question.marks),
  explanation: question.explanation?.trim() || null,
})
export const optionBody = (choice) => ({ option_text: choice.option_text.trim(), is_correct: Boolean(choice.is_correct) })

export const emptyPages = { current_page: 1, last_page: 1, total: 0 }
export const blankQuiz = () => ({
  title: '', description: '', passing_score: 70, total_marks: 10,
  time_limit: 15, max_attempts: '',
})
export const quizFields = (quiz) => ({
  title: quiz.title,
  description: quiz.description || '',
  passing_score: quiz.passing_score,
  total_marks: quiz.total_marks,
  time_limit: quiz.time_limit ?? '',
  max_attempts: quiz.max_attempts ?? '',
})
const nullableNumber = (value) => value === '' || value == null ? null : Number(value)
export const quizBody = (form) => ({
  title: form.title.trim(),
  description: form.description.trim(),
  passing_score: Number(form.passing_score),
  total_marks: Number(form.total_marks),
  time_limit: nullableNumber(form.time_limit),
  max_attempts: nullableNumber(form.max_attempts),
})
export const ordered = (items) => [...items].sort((a, b) => a.order - b.order)

export function renderQuizFields(form, onChange, disabled, t) {
  const update = (key, value) => onChange({ ...form, [key]: value })
  return <fieldset className="quiz-fieldset" disabled={disabled}>
    <label className="field"><span>{t('quizTitle')}</span><input required maxLength={255} value={form.title} onChange={(e) => update('title', e.target.value)} /></label>
    <label className="field"><span>{t('description')}</span><textarea rows="2" value={form.description} onChange={(e) => update('description', e.target.value)} /></label>
    <div className="form-grid form-grid-compact">
      <label className="field"><span>{t('passingScore')} (%)</span><input required type="number" min="0" max="100" step="1" value={form.passing_score} onChange={(e) => update('passing_score', e.target.value)} /></label>
      <label className="field"><span>{t('totalMarks')}</span><input required type="number" min="1" step="1" value={form.total_marks} onChange={(e) => update('total_marks', e.target.value)} /></label>
      <label className="field"><span>{t('quizTimeLimit')}</span><input type="number" min="1" max="525600" step="1" placeholder={t('quizUnlimited')} value={form.time_limit} onChange={(e) => update('time_limit', e.target.value)} /></label>
      <label className="field"><span>{t('quizMaxAttempts')}</span><input type="number" min="1" max="100000" step="1" placeholder={t('quizUnlimited')} value={form.max_attempts} onChange={(e) => update('max_attempts', e.target.value)} /></label>
    </div>
    <p className="muted-note">{t('quizUnlimitedHint')}</p>
  </fieldset>
}
