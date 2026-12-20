import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { api, groups, instrumentFor, renderResources } from './learningShared'

export default function LessonEditor() {
  const { t } = useTranslation()
  const { lesson, nextOrder: order } = useSelector((state) => state.ui.learningEditor)
  const route = location.pathname.match(/^\/courses\/(\d+)/)
  const course = 'courses/' + route?.[1]
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [type, setType] = useState(
    lesson?.content_type === 'piano'
      ? 'video'
      : lesson?.content_type || 'video',
  )
  const [practice, setPractice] = useState(instrumentFor(lesson))
  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }
  function save(e) {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    fields.practice_instrument = practice
    fields.group_notes = {}
    for (const id of Object.keys(groups)) {
      fields.group_notes[id] = fields['notes_' + id].trim() || null
      delete fields['notes_' + id]
    }
    run(async () => {
      const { data } = await api(
        lesson ? 'lessons/' + lesson.id : course + '/lessons',
        lesson ? 'PATCH' : 'POST',
        fields,
      )
      location.assign('?lesson=' + data.id)
    })
  }
  function upload(e) {
    e.preventDefault()
    const form = e.currentTarget
    const fields = new FormData(form)
    const file = fields.get('file')
    const ext = file.name.split('.').pop().toLowerCase()
    fields.set(
      'material_type',
      {
        mp4: 'video',
        webm: 'video',
        mp3: 'audio',
        wav: 'audio',
        txt: 'document',
        pdf: 'pdf',
      }[ext] || 'image',
    )
    fields.set('title', file.name)
    run(async () => {
      await api('lessons/' + lesson.id + '/materials', 'POST', fields)
      form.reset()
    })
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <form className="panel" onSubmit={save}>
        <label>
          {t('learningTitle')}
          <input
            name="title"
            required
            maxLength={255}
            defaultValue={lesson?.title}
          />
        </label>
        <label>
          {t('learningYoutubeUrl')}
          <input
            type="url"
            name="youtube_url"
            placeholder="https://www.youtube.com/watch?v=…"
            defaultValue={
              lesson?.youtube_id
                ? 'https://www.youtube.com/watch?v=' + lesson.youtube_id
                : ''
            }
          />
        </label>
        <label>
          {t('learningOptionalPracticeLabel')}
          <select
            value={practice}
            onChange={(e) => setPractice(e.target.value)}
          >
            <option value="none">{t('learningNone')}</option>
            <option value="piano">{t('learningInstrument_piano')}</option>
            <option value="guitar">{t('learningInstrument_guitar')}</option>
            <option value="drums">{t('learningInstrument_drums')}</option>
          </select>
        </label>
        <label>
          {t('learningDescription')}
          <textarea name="description" defaultValue={lesson?.description} />
        </label>
        <div className="tools">
          <label>
            {t('learningOrder')}
            <input
              type="number"
              name="order"
              min="1"
              required
              defaultValue={lesson?.order || order}
            />
          </label>
          <label>
            {t('learningContentType')}
            <select
              name="content_type"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="text">{t('learningContentType_text')}</option>
              <option value="video">{t('learningContentType_video')}</option>
            </select>
          </label>
          {practice === 'piano' && (
            <label>
              {t('learningStartingOctave')}
              <input
                name="piano_octave"
                type="number"
                required
                min="1"
                max="6"
                defaultValue={lesson?.piano_octave || 4}
              />
            </label>
          )}
          <label>
            {t('learningStatus')}
            <select name="status" defaultValue={lesson?.status || 'draft'}>
              <option value="draft">{t('status_draft')}</option>
              <option value="published">{t('status_published')}</option>
              <option value="archived">{t('status_archived')}</option>
            </select>
          </label>
        </div>
        <small>{t('learningLessonOrderNote')}</small>
        <label>
          {t('learningLessonNotesLabel')}
          <textarea rows={6} name="content" defaultValue={lesson?.content} />
        </label>
        <details>
          <summary>{t('learningCustomizeNotes')}</summary>
          <small>{t('learningBlankGroupNotes')}</small>
          {Object.entries(groups).map(([id, label]) => (
            <label key={id}>
              {t(groups[id] || label)}
              <textarea
                rows={4}
                name={'notes_' + id}
                maxLength={10000}
                defaultValue={lesson?.group_notes?.[id] || ''}
              />
            </label>
          ))}
        </details>
        <button disabled={busy}>{t('learningSaveLesson')}</button>
      </form>
      {!lesson ? (
        <p>{t('learningSaveDraftFirst')}</p>
      ) : (
        <>
          <form className="panel" onSubmit={upload}>
            <h2>{t('learningVideoMaterials')}</h2>
            <label>
              {t('learningMaterialTypes')}
              <input
                name="file"
                type="file"
                required
                accept=".mp4,.webm,.pdf,.jpg,.jpeg,.png,.mp3,.wav,.txt"
              />
            </label>
            <button disabled={busy}>{t('learningUploadFile')}</button>
          </form>
          {renderResources(lesson, (id) => {
              if (window.confirm(t('learningConfirmRemoveFile')))
                run(() => api('materials/' + id, 'DELETE'))
            }, t)}
        </>
      )}
    </>
  )
}
