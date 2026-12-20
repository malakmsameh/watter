import { useEffect, useState } from 'react'
import { apiData, apiRequest } from '../../api/client'
import { blankQuestion, questionTypes } from './QuizForms'
import QuestionEditor from './QuestionEditor'

function renderAiQuizForm(lesson, lessons, form, onChange, onSubmit, loading, onCancel, t) {
  const availableLessons = [...new Map([lesson, ...lessons].map((item) => [item.id, item])).values()]
  const update = (key, value) => onChange({ ...form, [key]: value })
  const toggleLesson = (lessonId) => {
    const selected = form.lesson_ids.includes(lessonId)
    update('lesson_ids', selected
      ? form.lesson_ids.filter((id) => id !== lessonId)
      : [...form.lesson_ids, lessonId])
  }
  const toggleQuestionType = (type) => {
    const selected = form.question_types.includes(type)
    update('question_types', selected
      ? form.question_types.filter((item) => item !== type)
      : [...form.question_types, type])
  }

  return <form className="compact-form quiz-ai-form" onSubmit={onSubmit}>
    <h4>{t('quizAiGenerate')}</h4>
    <label className="field"><span>{t('quizAiScope')}</span><select value={form.scope} onChange={(event) => update('scope', event.target.value)}>
      <option value="current_lesson">{t('quizAiCurrentLesson')}</option>
      <option value="selected_lessons">{t('quizAiSelectedLessons')}</option>
      <option value="course">{t('quizAiWholeCourse')}</option>
    </select></label>
    {form.scope === 'selected_lessons' && <fieldset className="quiz-ai-lessons">
      <legend>{t('quizAiChooseLessons')}</legend>
      {availableLessons.map((item) => <label key={item.id}><input type="checkbox" checked={form.lesson_ids.includes(item.id)} onChange={() => toggleLesson(item.id)} /> {item.title}</label>)}
    </fieldset>}
    <label className="field"><span>{t('quizTitle')}</span><input maxLength="255" value={form.title} onChange={(event) => update('title', event.target.value)} placeholder={t('quizAiTitleOptional')} /></label>
    <div className="form-grid form-grid-compact">
      <label className="field"><span>{t('quizAiQuestionCount')}</span><input type="number" min="2" max="15" value={form.question_count} onChange={(event) => update('question_count', Number(event.target.value))} /></label>
      <label className="field"><span>{t('quizAiDifficulty')}</span><select value={form.difficulty} onChange={(event) => update('difficulty', event.target.value)}><option value="easy">{t('quizDifficulty_easy')}</option><option value="medium">{t('quizDifficulty_medium')}</option><option value="hard">{t('quizDifficulty_hard')}</option></select></label>
      <label className="field"><span>{t('quizAiLanguage')}</span><select value={form.locale} onChange={(event) => update('locale', event.target.value)}><option value="ar">{t('quizAiArabic')}</option><option value="en">{t('quizAiEnglish')}</option></select></label>
    </div>
    <fieldset className="quiz-ai-types">
      <legend>{t('quizAiQuestionTypes')}</legend>
      {questionTypes.map((type) => <label key={type}><input type="checkbox" checked={form.question_types.includes(type)} onChange={() => toggleQuestionType(type)} /> {t(`quizType_${type}`)}</label>)}
    </fieldset>
    <label className="field"><span>{t('quizAiInstructions')}</span><textarea rows="2" maxLength="1000" value={form.instructions} onChange={(event) => update('instructions', event.target.value)} placeholder={t('quizAiInstructionsHint')} /></label>
    <p className="muted-note">{t('quizAiReviewNotice')}</p>
    <div className="quiz-action-row">
      <button className="button button-primary" disabled={loading || (form.scope === 'selected_lessons' && form.lesson_ids.length === 0) || form.question_types.length === 0}>{loading ? t('quizAiGenerating') : t('quizAiGenerate')}</button>
      <button className="button button-outline" type="button" disabled={loading} onClick={onCancel}>{t('cancel')}</button>
    </div>
  </form>
}

function renderAiQuizReview(preview, onChange, onSave, onCancel, onRegenerate, regenerating, saving, t) {
  const replaceQuestion = (index, question) => onChange({ ...preview, questions: preview.questions.map((item, i) => i === index ? question : item) })
  const moveQuestion = (index, direction) => {
    const next = [...preview.questions]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange({ ...preview, questions: next })
  }

  return <section className="compact-form quiz-ai-review">
    <h4>{t('quizAiReview')}</h4>
    <label className="field"><span>{t('quizTitle')}</span><input required maxLength="255" value={preview.title} onChange={(event) => onChange({ ...preview, title: event.target.value })} /></label>
    <label className="field"><span>{t('description')}</span><textarea rows="2" value={preview.description} onChange={(event) => onChange({ ...preview, description: event.target.value })} /></label>
    {preview.questions.map((question, index) => <article className="question-card quiz-ai-question" key={`preview-${index}`}>
      <div className="section-heading"><strong>{t('quizQuestionNumber', { number: index + 1 })}</strong><div className="quiz-action-row">
        <button type="button" className="text-button" disabled={regenerating || saving} onClick={() => onRegenerate(index)}>{t('quizAiRegenerateQuestion')}</button>
        <button type="button" className="text-button" disabled={index === 0 || saving} onClick={() => moveQuestion(index, -1)}>{t('quizMoveUp')}</button>
        <button type="button" className="text-button" disabled={index === preview.questions.length - 1 || saving} onClick={() => moveQuestion(index, 1)}>{t('quizMoveDown')}</button>
        <button type="button" className="text-button danger-text" disabled={saving} onClick={() => onChange({ ...preview, questions: preview.questions.filter((_, i) => i !== index) })}>{t('delete')}</button>
      </div></div>
      <QuestionEditor question={question} onChange={(updated) => replaceQuestion(index, updated)} disabled={regenerating || saving} name={`ai-${index}`} t={t} />
    </article>)}
    <div className="quiz-action-row">
      <button type="button" className="button button-outline" disabled={saving} onClick={() => onChange({ ...preview, questions: [...preview.questions, blankQuestion()] })}>+ {t('quizAiAddQuestion')}</button>
      <button type="button" className="button button-primary" disabled={saving || regenerating || preview.questions.length < 2 || !preview.title.trim()} onClick={onSave}>{saving ? t('saving') : t('quizAiSaveDraft')}</button>
      <button type="button" className="button button-outline" disabled={saving || regenerating} onClick={onCancel}>{t('quizAiDiscardPreview')}</button>
    </div>
  </section>
}


export default function AiQuizGenerator({ lesson, lessons, course, onSaved, t, i18n }) {
  const [aiOpen, setAiOpen] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiSaving, setAiSaving] = useState(false)
  const [aiRegenerating, setAiRegenerating] = useState(false)
  const [aiPreview, setAiPreview] = useState(null)
  const [aiForm, setAiForm] = useState(() => ({
    scope: 'current_lesson', lesson_ids: [lesson.id], title: '', question_count: 5,
    difficulty: 'medium', question_types: ['multiple_choice'],
    locale: i18n.resolvedLanguage === 'en' ? 'en' : 'ar', instructions: '',
  }))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!aiPreview) return
    function warn(event) { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [aiPreview])

  function aiRequestBody(questionCount = aiForm.question_count, questionTypes = aiForm.question_types, difficulty = aiForm.difficulty) {
    return {
      scope: aiForm.scope,
      lesson_ids: aiForm.scope === 'selected_lessons' ? aiForm.lesson_ids : undefined,
      title: aiForm.title,
      question_count: Number(questionCount),
      difficulty,
      question_types: questionTypes,
      locale: aiForm.locale,
      instructions: aiForm.instructions,
    }
  }

  async function generateAiQuiz(event) {
    event.preventDefault()
    if (!aiForm.question_types.length || (aiForm.scope === 'selected_lessons' && !aiForm.lesson_ids.length)) {
      setError(t('quizAiSelectRequirements'))
      return
    }
    setError('')
    setAiLoading(true)
    try {
      const result = apiData(await apiRequest(`/api/v1/lessons/${lesson.id}/quizzes/ai/generate`, {
        method: 'POST', body: aiRequestBody(),
      }))
      setAiPreview(result.preview)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setAiLoading(false)
    }
  }

  async function regenerateAiQuestion(index) {
    const current = aiPreview?.questions[index]
    if (!current) return
    setError('')
    setAiRegenerating(true)
    try {
      const result = apiData(await apiRequest(`/api/v1/lessons/${lesson.id}/quizzes/ai/generate`, {
        method: 'POST', body: aiRequestBody(1, [current.question_type], current.difficulty || aiForm.difficulty),
      }))
      setAiPreview((preview) => ({
        ...preview,
        questions: preview.questions.map((question, i) => i === index ? result.preview.questions[0] : question),
      }))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setAiRegenerating(false)
    }
  }

  async function saveAiDraft() {
    setError('')
    setAiSaving(true)
    try {
      const created = apiData(await apiRequest(`/api/v1/lessons/${lesson.id}/quizzes/ai/save`, {
        method: 'POST',
        body: { ...aiPreview, passing_score: 70, time_limit: null },
      }))
      setAiPreview(null)
      setAiOpen(false)
      await onSaved(created)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setAiSaving(false)
    }
  }

  return <>
    {error && <p className="form-error" role="alert">{error}</p>}
      <div className="quiz-ai-toolbar">
        <div><strong>{t('quizAiGenerate')}</strong><p className="muted-note">{t('quizAiHelp', { course: course?.title || '' })}</p></div>
        <button type="button" className="button button-outline" disabled={aiLoading || aiSaving} aria-expanded={aiOpen} onClick={() => setAiOpen((open) => !open)}>{aiOpen ? t('cancel') : t('quizAiGenerate')}</button>
      </div>
      {aiOpen && !aiPreview && renderAiQuizForm(lesson, lessons, aiForm, setAiForm, generateAiQuiz, aiLoading, () => setAiOpen(false), t)}
      {aiLoading && <p className="muted-note" role="status">{t('quizAiGenerating')}</p>}
      {aiPreview && renderAiQuizReview(aiPreview, setAiPreview, saveAiDraft, () => setAiPreview(null), regenerateAiQuestion, aiRegenerating, aiSaving, t)}
  </>
}
