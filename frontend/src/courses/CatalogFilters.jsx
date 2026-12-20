export default function CatalogFilters({ values, categories, onChange, onApply, onClear }) {
  const instruments = categories.filter((category) => category.category_type === 'instrument')

  // Add or remove one instrument from the selected filters.
  function toggleInstrument(id) {
    const selected = values.categoryIds.includes(id)
    onChange({
      ...values,
      categoryIds: selected
        ? values.categoryIds.filter((item) => item !== id)
        : [...values.categoryIds, id],
    })
  }

  return (
    <form className="catalog-filters" onSubmit={(event) => {
      event.preventDefault()
      onApply()
    }}>
      <div className="catalog-finder">
        <label htmlFor="catalog-search">ابحث عن دورة</label>
        <input id="catalog-search" type="search" maxLength={200} value={values.search}
          placeholder="اسم الدورة أو الآلة أو المدرّس"
          onChange={(event) => onChange({ ...values, search: event.target.value })} />
        <button className="primary-link" type="submit">بحث</button>
      </div>

      <fieldset className="catalog-instrument-pills">
        <legend>الآلات الموسيقية</legend>
        <button type="button" className={!values.categoryIds.length ? 'selected' : ''}
          onClick={() => onChange({ ...values, categoryIds: [] })}>كل الآلات</button>
        {instruments.map((category) => {
          const id = String(category.id)
          return (
            <label key={id}>
              <input type="checkbox" checked={values.categoryIds.includes(id)}
                onChange={() => toggleInstrument(id)} />
              {category.name_ar || category.name}
            </label>
          )
        })}
      </fieldset>

      <label className="catalog-field">
        <span>المستوى</span>
        <select value={values.level}
          onChange={(event) => onChange({ ...values, level: event.target.value })}>
          <option value="">كل المستويات</option>
          <option value="beginner">مبتدئ</option>
          <option value="intermediate">متوسط</option>
          <option value="advanced">متقدم</option>
        </select>
      </label>

      <button className="language-switch" type="button" onClick={onClear}>مسح الفلاتر</button>
    </form>
  )
}
