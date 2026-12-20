import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { apiData, apiRequest } from '../../api/client'
import { renderPagination } from '../../components/Pagination'
import { blankQuiz, blankQuestion, quizFields, quizBody, ordered, questionBody, optionBody, renderQuizFields, emptyPages } from './QuizForms'
import QuestionEditor from './QuestionEditor'
import AiQuizGenerator from './AiQuizGenerator'
import QuizGradebook from './QuizGradebook'
import { clearQuizWorkspace } from '../../ui/uiSlice'

export default function QuizManager() {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()
  const quizWorkspace = useSelector((state) => state.ui.quizWorkspace)
  const lesson = quizWorkspace?.lesson
  const course = quizWorkspace?.course
  const lessons = quizWorkspace?.lessons || []
  const showCloseButton = !quizWorkspace?.embedded
  const [quizList, setQuizList] = useState(null)
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [questions, setQuestions] = useState([])
  const [quizForm, setQuizForm] = useState(blankQuiz)
  const [questionForm, setQuestionForm] = useState(blankQuestion)
  const [editingQuestion, setEditingQuestion] = useState(null)
  const [gradebook, setGradebook] = useState(null)
  const [gradeLoading, setGradeLoading] = useState(false)
  const [gradeError, setGradeError] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const hasAttempts = (gradebook?.total || 0) > 0
  const locked = !gradebook || hasAttempts || gradeLoading || Boolean(gradeError)
  const canEditQuestions = !locked && selectedQuiz?.status === 'draft'
  const metadataDirty = selectedQuiz && JSON.stringify(quizBody(quizForm)) !== JSON.stringify(quizBody(quizFields(selectedQuiz)))
  const questionDirty = JSON.stringify(questionForm) !== JSON.stringify(editingQuestion || blankQuestion())
  const assignedMarks = questions.reduce((sum, question) => sum + Number(question.marks), 0)

  // A lesson's quiz list is paginated by Laravel.
  async function loadQuizzes(page = 1) {
    try {
      const result = await apiRequest(`/api/v1/lessons/${lesson.id}/quizzes?per_page=10&page=${page}`)
      if (page > result.last_page) {
        const lastPage = await apiRequest(`/api/v1/lessons/${lesson.id}/quizzes?per_page=10&page=${result.last_page}`)
        setQuizList(lastPage)
      } else {
        setQuizList(result)
      }
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  useEffect(() => {
    let active = true
    apiRequest(`/api/v1/lessons/${lesson.id}/quizzes?per_page=10&page=1`)
      .then(result => { if (active) setQuizList(result) })
      .catch(requestError => { if (active) setError(requestError.message) })
    return () => { active = false }
  }, [lesson.id])

  useEffect(() => {
    if (!metadataDirty && !questionDirty) return
    function warn(event) {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [metadataDirty, questionDirty])

  async function handleAiSaved(created) {
    await openQuiz(created)
    setNotice(t('quizAiSaved'))
  }

  async function loadGrades(quizId, page = 1) {
    setGradeLoading(true)
    setGradeError('')
    try {
      setGradebook(await apiRequest(`/api/v1/quizzes/${quizId}/grades?per_page=10&page=${page}`))
    } catch (requestError) {
      setGradeError(requestError.message)
    } finally {
      setGradeLoading(false)
    }
  }

  function clearQuestionForm() {
    setEditingQuestion(null)
    setQuestionForm(blankQuestion())
  }

  function startAction() {
    setSaving(true)
    setError('')
    setNotice('')
  }

  async function openQuiz(quiz) {
    startAction()
    setGradebook(null)
    clearQuestionForm()
    try {
      const details = apiData(await apiRequest(`/api/v1/quizzes/${quiz.id}`))
      setSelectedQuiz(details)
      setQuizForm(quizFields(details))
      setQuestions(ordered(details.questions || []))
      await loadGrades(details.id)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  function backToList() {
    if ((metadataDirty || questionDirty) && !window.confirm(t('quizDiscardChanges'))) return
    setSelectedQuiz(null)
    setQuizForm(blankQuiz())
    clearQuestionForm()
    setError('')
    setNotice('')
    void loadQuizzes(quizList?.current_page || 1)
  }

  async function saveQuiz(event) {
    event.preventDefault()
    startAction()
    try {
      if (!selectedQuiz) {
        const created = apiData(await apiRequest(`/api/v1/lessons/${lesson.id}/quizzes`, {
          method: 'POST', body: { ...quizBody(quizForm), status: 'draft' },
        }))
        await openQuiz(created)
      } else {
        const updated = apiData(await apiRequest(`/api/v1/quizzes/${selectedQuiz.id}`, {
          method: 'PATCH', body: quizBody(quizForm),
        }))
        setSelectedQuiz(updated)
        setQuizForm(quizFields(updated))
      }
      setNotice(t('quizSaved'))
    } catch (requestError) {
      setError(requestError.message)
      if (selectedQuiz) await loadGrades(selectedQuiz.id)
    } finally {
      setSaving(false)
    }
  }

  async function deleteQuiz() {
    if (!window.confirm(t('confirmDeleteQuiz'))) return
    startAction()
    try {
      await apiRequest(`/api/v1/quizzes/${selectedQuiz.id}`, { method: 'DELETE' })
      setSelectedQuiz(null)
      setQuizForm(blankQuiz())
      clearQuestionForm()
      await loadQuizzes(quizList?.current_page || 1)
      setNotice(t('quizDeleted'))
    } catch (requestError) {
      setError(requestError.message)
      await loadGrades(selectedQuiz.id)
    } finally {
      setSaving(false)
    }
  }

  async function setQuizStatus(status) {
    if (metadataDirty || questionDirty) {
      setError(t('quizSaveBeforeStatus'))
      return
    }
    if (status === 'published' && (!questions.length || assignedMarks !== Number(selectedQuiz.total_marks))) {
      setError(t('quizAssignedMarks', { assigned: assignedMarks, total: selectedQuiz.total_marks }))
      return
    }
    startAction()
    try {
      const path = `/api/v1/quizzes/${selectedQuiz.id}`
      let response
      if (status === 'draft') {
        response = await apiRequest(path, { method: 'PATCH', body: { status } })
      } else {
        const action = status === 'published' ? 'publish' : 'archive'
        response = await apiRequest(path + '/' + action, { method: 'POST' })
      }
      setSelectedQuiz(apiData(response))
      setNotice(t('quizSaved'))
    } catch (requestError) {
      setError(requestError.message)
      await loadGrades(selectedQuiz.id)
    } finally {
      setSaving(false)
    }
  }

  function validateQuestion() {
    const choices = questionForm.options
    const texts = choices.map(choice => choice.option_text.trim().toLowerCase())
    if (!questionForm.question_text.trim() || !Number.isInteger(Number(questionForm.marks)) || Number(questionForm.marks) < 1) return t('quizQuestionRequired')
    if (texts.some(text => !text || text.length > 1000) || new Set(texts).size !== texts.length) return t('quizUniqueOptions')
    const count = choices.length
    if ((questionForm.question_type === 'multiple_choice' && count < 2) || (questionForm.question_type === 'true_false' && count !== 2) || (questionForm.question_type === 'short_answer' && count !== 1)) return t('quizOptionCount')
    if (choices.filter(choice => choice.is_correct).length !== 1) return t('quizOneCorrectHint')
    return ''
  }

  async function reloadQuestions() {
    const response = await apiRequest(`/api/v1/quizzes/${selectedQuiz.id}/questions`)
    setQuestions(ordered(apiData(response) || []))
  }

  function editQuestion(question) {
    if (questionDirty && !window.confirm(t('quizDiscardChanges'))) return
    setEditingQuestion(question)
    setQuestionForm(question)
    setError('')
    setNotice('')
    document.getElementById('quiz-question-editor')?.scrollIntoView({ block: 'start' })
  }

  async function saveQuestion(event) {
    event.preventDefault()
    const validation = validateQuestion()
    if (validation) {
      setError(validation)
      return
    }
    startAction()
    let created = null
    let optionsSaved = false
    try {
      let questionId
      if (editingQuestion) {
        questionId = editingQuestion.id
        await apiRequest(`/api/v1/questions/${questionId}`, { method: 'PATCH', body: questionBody(questionForm) })
        // Delete removed options before saving replacements.
        for (const previous of editingQuestion.options) {
          if (!questionForm.options.find(choice => choice.id === previous.id)) {
            await apiRequest(`/api/v1/options/${previous.id}`, { method: 'DELETE' })
          }
        }
      } else {
        const order = Math.max(0, ...questions.map(question => question.order)) + 1
        created = apiData(await apiRequest(`/api/v1/quizzes/${selectedQuiz.id}/questions`, {
          method: 'POST', body: { ...questionBody(questionForm), order },
        }))
        questionId = created.id
      }
      // The API stores each option separately. Write sequentially for SQLite.
      for (const choice of questionForm.options) {
        if (choice.id) {
          const previous = editingQuestion.options.find(item => item.id === choice.id)
          if (JSON.stringify(optionBody(previous)) !== JSON.stringify(optionBody(choice))) {
            await apiRequest(`/api/v1/options/${choice.id}`, { method: 'PATCH', body: optionBody(choice) })
          }
        } else {
          await apiRequest(`/api/v1/questions/${questionId}/options`, { method: 'POST', body: optionBody(choice) })
        }
      }
      optionsSaved = true
      clearQuestionForm()
      await reloadQuestions()
      setNotice(t('quizQuestionSaved'))
    } catch (requestError) {
      // Roll back only a new, partially created question. Existing records are never removed here.
      try {
        if (created && !optionsSaved) await apiRequest(`/api/v1/questions/${created.id}`, { method: 'DELETE' })
        await reloadQuestions()
        if (editingQuestion) clearQuestionForm()
        setError(requestError.message + ' ' + t('quizRefreshQuestionError'))
      } catch (refreshError) {
        setError(requestError.message + ' ' + refreshError.message)
      }
      await loadGrades(selectedQuiz.id)
    } finally {
      setSaving(false)
    }
  }

  async function deleteQuestion(question) {
    if (!window.confirm(t('confirmDeleteQuestion'))) return
    startAction()
    try {
      await apiRequest(`/api/v1/questions/${question.id}`, { method: 'DELETE' })
      if (editingQuestion?.id === question.id) clearQuestionForm()
      await reloadQuestions()
      setNotice(t('quizSaved'))
    } catch (requestError) {
      setError(requestError.message)
      await loadGrades(selectedQuiz.id)
    } finally {
      setSaving(false)
    }
  }

  async function moveQuestion(index, direction) {
    const current = questions[index]
    const neighbor = questions[index + direction]
    if (!neighbor) return
    startAction()
    try {
      // Use a free order temporarily to avoid duplicate orders in the database.
      const temporary = Math.max(...questions.map(question => question.order)) + 1
      await apiRequest(`/api/v1/questions/${current.id}/reorder`, { method: 'POST', body: { order: temporary } })
      await apiRequest(`/api/v1/questions/${neighbor.id}/reorder`, { method: 'POST', body: { order: current.order } })
      await apiRequest(`/api/v1/questions/${current.id}/reorder`, { method: 'POST', body: { order: neighbor.order } })
      await reloadQuestions()
    } catch (requestError) {
      setError(requestError.message)
      try { await reloadQuestions() } catch (refreshError) { setError(refreshError.message) }
      await loadGrades(selectedQuiz.id)
    } finally {
      setSaving(false)
    }
  }

  const status = selectedQuiz?.status
  const gradePages = gradebook || emptyPages
  return <div className="quiz-manager">
    <div className="form-heading"><div><p className="eyebrow">{lesson.title}</p><h3>{t('quizManagement')}</h3></div>{showCloseButton && <button type="button" className="icon-button" disabled={saving} onClick={() => dispatch(clearQuizWorkspace())} aria-label={t('close')}>x</button>}</div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="quiz-notice" role="status">{notice}</p>}
    {!selectedQuiz ? <>
      <AiQuizGenerator lesson={lesson} lessons={lessons} course={course} t={t} i18n={i18n} onSaved={handleAiSaved} />
      {!quizList && !error && <p className="muted-note" role="status">{t('loadingQuizzes')}</p>}
      {quizList?.data.length === 0 && <p className="muted-note">{t('noQuizzesYet')}</p>}
      <div className="quiz-list">{quizList?.data.map(quiz => <button className="quiz-list-item" key={quiz.id} type="button" disabled={saving} onClick={() => openQuiz(quiz)}><span><strong>{quiz.title}</strong><small>{t('status_' + quiz.status)} · {quiz.questions_count} {t('questions')}</small></span><span aria-hidden="true">›</span></button>)}</div>
      {quizList && renderPagination(quizList.current_page, quizList.last_page, quizList.total, loadQuizzes, t)}
      <form className="compact-form" onSubmit={saveQuiz}><h4>{t('createQuiz')}</h4>{renderQuizFields(quizForm, setQuizForm, saving, t)}<button className="button button-primary" disabled={saving}>{saving ? t('saving') : t('createQuiz')}</button></form>
    </> : <>
      <div className="quiz-action-row"><button className="text-button" type="button" disabled={saving} onClick={backToList}>{t('allQuizzes')}</button><a className="text-button" href="#quiz-gradebook">{t('quizGradebook')}</a></div>
      {hasAttempts && <p className="quiz-lock-note" role="status">{t('quizLockedAttempts')}</p>}
      {gradeError && <p className="quiz-lock-note" role="status">{t('quizLockUnknown')}</p>}
      <form className="compact-form" onSubmit={saveQuiz}>
        <div className="section-heading"><h4>{t('editQuiz')}</h4><span className={'status-pill status-' + status}>{t('status_' + status)}</span></div>
        {renderQuizFields(quizForm, setQuizForm, saving || locked, t)}
        <div className="form-footer quiz-action-row">
          <button className="button button-reject" type="button" disabled={saving || locked} onClick={deleteQuiz}>{t('deleteQuiz')}</button>
          {!locked && status !== 'draft' && <button className="button button-outline" type="button" disabled={saving} onClick={() => setQuizStatus('draft')}>{t('quizReturnToDraft')}</button>}
          {status === 'published' ? <button className="button button-outline" type="button" disabled={saving || gradeLoading || !!gradeError} onClick={() => setQuizStatus('archived')}>{t('archiveQuiz')}</button> : <button className="button button-outline" type="button" disabled={saving || gradeLoading || !!gradeError} onClick={() => setQuizStatus('published')}>{t('publishQuiz')}</button>}
          <button className="button button-primary" disabled={saving || locked || !metadataDirty}>{saving ? t('saving') : t('saveChanges')}</button>
        </div>
      </form>
      {canEditQuestions && <form id="quiz-question-editor" className="compact-form" onSubmit={saveQuestion}>
        <h4>{editingQuestion ? t('edit') + ' ' + t('questionText') : t('quizAddQuestion')}</h4>
        <QuestionEditor question={questionForm} onChange={setQuestionForm} disabled={saving} name="question" t={t} />
        <div className="quiz-action-row">
          <button className="button button-primary" disabled={saving}>{saving ? t('saving') : t('saveQuestion')}</button>
          {(editingQuestion || questionDirty) && <button className="button button-outline" type="button" disabled={saving} onClick={clearQuestionForm}>{t('cancel')}</button>}
        </div>
      </form>}
      <div className="question-list">
        <div className="section-heading"><h4>{t('questions')}</h4><span className={'quiz-marks-summary' + (assignedMarks !== Number(quizForm.total_marks) ? ' quiz-marks-mismatch' : '')}>{t('quizAssignedMarks', { assigned: assignedMarks, total: quizForm.total_marks })}</span></div>
        {!canEditQuestions && !locked && <p className="muted-note">{t('quizDraftToEdit')}</p>}
        {questions.length === 0 && <p className="muted-note">{t('quizNoQuestions')}</p>}
        {questions.map((question, index) => <article className="question-card quiz-question-form" key={question.id}>
          <div className="section-heading"><strong>{t('quizQuestionNumber', { number: index + 1 })}: {question.question_text}</strong><span>{question.marks} {t('marks')}</span></div>
          <small>{t('quizType_' + question.question_type)}</small>
          <ul>{question.options.map(choice => <li key={choice.id}>{choice.option_text}{choice.is_correct && ' ✓'}</li>)}</ul>
          <div className="quiz-action-row">
            <button type="button" className="button button-outline" disabled={saving || !canEditQuestions} onClick={() => editQuestion(question)}>{t('edit')}</button>
            <button type="button" className="button button-outline" disabled={saving || !canEditQuestions || questionDirty || index === 0} onClick={() => moveQuestion(index, -1)}>{t('quizMoveUp')}</button>
            <button type="button" className="button button-outline" disabled={saving || !canEditQuestions || questionDirty || index === questions.length - 1} onClick={() => moveQuestion(index, 1)}>{t('quizMoveDown')}</button>
            <button type="button" className="text-button danger-text" disabled={saving || !canEditQuestions || questionDirty} onClick={() => deleteQuestion(question)}>{t('delete')}</button>
          </div>
        </article>)}
      </div>
      <QuizGradebook grades={gradebook?.data || []} pages={gradePages} loading={gradeLoading} error={gradeError} onPageChange={(page) => loadGrades(selectedQuiz.id, page)} onRefresh={() => loadGrades(selectedQuiz.id, gradePages.current_page)} disabled={saving} t={t} i18n={i18n} />
    </>}
  </div>
}
