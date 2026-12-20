import { questionTypes, option } from './QuizForms'

export default function QuestionEditor({ question, onChange, disabled, name, t }) {
  const update = (key, value) => onChange({ ...question, [key]: value })
  const choices = question.options || []
  const short = question.question_type === 'short_answer'
  const multiple = question.question_type === 'multiple_choice'
  function changeType(type) {
    if (type === question.question_type) return
    let next = [option('', true), option()]
    if (type === 'short_answer') next = [option('', true)]
    if (type === 'true_false') next = [option(t('quizTrue'), true), option(t('quizFalse'))]
    onChange({ ...question, question_type: type, options: next })
  }
  function updateChoice(index, text) {
    update('options', choices.map((choice, i) => i === index ? { ...choice, option_text: text } : choice))
  }
  function chooseCorrect(index) {
    update('options', choices.map((choice, i) => ({ ...choice, is_correct: i === index })))
  }
  function removeChoice(index) {
    const next = choices.filter((_, i) => i !== index)
    if (!next.some((choice) => choice.is_correct) && next.length) next[0] = { ...next[0], is_correct: true }
    update('options', next)
  }
  return <fieldset className="quiz-fieldset" disabled={disabled}>
    <label className="field"><span>{t('questionText')}</span><textarea required rows="2" value={question.question_text} onChange={(e) => update('question_text', e.target.value)} /></label>
    <div className="form-grid form-grid-compact">
      <label className="field"><span>{t('quizQuestionType')}</span><select value={question.question_type} onChange={(e) => changeType(e.target.value)}>{questionTypes.map((type) => <option key={type} value={type}>{t(`quizType_${type}`)}</option>)}</select></label>
      <label className="field"><span>{t('quizAiDifficulty')}</span><select value={question.difficulty || 'medium'} onChange={(e) => update('difficulty', e.target.value)}><option value="easy">{t('quizDifficulty_easy')}</option><option value="medium">{t('quizDifficulty_medium')}</option><option value="hard">{t('quizDifficulty_hard')}</option></select></label>
      <label className="field"><span>{t('marks')}</span><input type="number" required min="1" step="1" value={question.marks} onChange={(e) => update('marks', e.target.value)} /></label>
    </div>
    <div className="section-heading quiz-options-heading"><strong>{short ? t('correctAnswer') : t('quizAnswerOptions')}</strong>{multiple && <button className="text-button" type="button" onClick={() => update('options', [...choices, option()])}>{t('addOption')}</button>}</div>
    {short && <p className="muted-note">{t('quizShortHint')}</p>}
    {choices.map((choice, index) => <div className={`option-edit-row quiz-option ${choice.is_correct ? 'quiz-option-correct' : ''}`} key={choice.id ?? `new-${index}`}>
      <input required maxLength={1000} aria-label={short ? t('correctAnswer') : t('optionNumber', { number: index + 1 })} placeholder={short ? t('correctAnswer') : t('optionNumber', { number: index + 1 })} value={choice.option_text} onChange={(e) => updateChoice(index, e.target.value)} />
      {!short && <label><input type="radio" name={`correct-${name}`} checked={Boolean(choice.is_correct)} onChange={() => chooseCorrect(index)} /> {t('correctAnswer')}</label>}
      {multiple && choices.length > 2 && <button className="text-button danger-text" type="button" onClick={() => removeChoice(index)}>{t('delete')}</button>}
    </div>)}
    {!short && <p className="muted-note">{t('quizOneCorrectHint')}</p>}
    <label className="field"><span>{t('quizExplanation')}</span><textarea rows="2" value={question.explanation || ''} onChange={(e) => update('explanation', e.target.value)} /></label>
  </fieldset>
}
