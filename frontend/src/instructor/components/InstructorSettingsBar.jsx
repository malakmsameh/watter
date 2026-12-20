import ThemeSwitch from '../../design/ThemeSwitch'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { setLearningMode } from '../../ui/uiSlice'

export function InstructorSettingsBar() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const mode = useSelector((state) => state.ui.learningMode)
  function updateMode(event) {
    dispatch(setLearningMode(event.target.value))
  }
  return <div className="instructor-settings">
    <label htmlFor="learning-mode">{t('learningMode')}<select id="learning-mode" value={mode} onChange={updateMode}><option value="kids">{t('kidsMode')}</option><option value="teen">{t('intermediateMode')}</option><option value="advanced">{t('advancedMode')}</option></select></label>
  </div>
}

export function InstructorThemeToggle() {
  return <ThemeSwitch floating={false} />
}
