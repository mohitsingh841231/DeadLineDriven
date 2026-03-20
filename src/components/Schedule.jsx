import { useState } from 'react'

function Schedule({ subjects, checkedItems, onCheckboxChange, onClearAll, onDeleteChapter }) {
  const [sortOrder, setSortOrder] = useState('desc')

  const getDaysLeft = (date) => {
    return Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24))
  }

  const calculateSubjectProgress = (subjId, chaps) => {
    let checked = 0
    for (let i = 1; i <= chaps; i++) {
      if (checkedItems[`${subjId}-${i}`]) checked++
    }
    return chaps === 0 ? 0 : Math.round((checked / chaps) * 100)
  }

  const mergeByProgress = (left, right, order) => {
    const merged = []
    let i = 0
    let j = 0

    while (i < left.length && j < right.length) {
      const shouldTakeLeft =
        order === 'desc'
          ? left[i].progress >= right[j].progress
          : left[i].progress <= right[j].progress

      if (shouldTakeLeft) {
        merged.push(left[i])
        i++
      } else {
        merged.push(right[j])
        j++
      }
    }

    return [...merged, ...left.slice(i), ...right.slice(j)]
  }

  const mergeSortByProgress = (arr, order) => {
    if (arr.length <= 1) return arr
    const mid = Math.floor(arr.length / 2)
    const left = mergeSortByProgress(arr.slice(0, mid), order)
    const right = mergeSortByProgress(arr.slice(mid), order)
    return mergeByProgress(left, right, order)
  }

  const subjectsWithProgress = subjects.map((s) => ({
    ...s,
    progress: calculateSubjectProgress(s.id, s.chaps),
  }))

  const sortedSubjects = mergeSortByProgress(subjectsWithProgress, sortOrder)

  return (
    <div className="card" style={{
      marginTop: '25px',
      boxShadow: '0 0px 45px 6px rgb(18, 19, 20), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h2 style={{ margin: 0, fontSize: '18px' }}>
          Schedule for {new Date().toLocaleDateString()}
        </h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            style={{
              padding: '8px 10px',
              borderRadius: '10px',
              border: '1px solid var(--input-border)',
              background: 'var(--input-bg)',
              color: 'var(--text-main)',
              fontWeight: 600,
            }}
          >
            <option value="desc">Sort: Highest %</option>
            <option value="asc">Sort: Lowest %</option>
          </select>
          <button
            onClick={onClearAll}
            style={{
              background: 'none',
              color: 'var(--urgent)',
              fontWeight: 600,
              fontSize: '13px',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            CLEAR ALL
          </button>
        </div>
      </div>
      <div className="task-list">
        {sortedSubjects.map((s) => {
          return Array.from({ length: s.chaps }).map((_, i) => {
            const key = `${s.id}-${i + 1}`
            const daysLeft = getDaysLeft(s.date)
            const isUrgent = daysLeft <= 3

            return (
              <div key={key} className="task-item">
                <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  <input
                    type="checkbox"
                    checked={checkedItems[key] || false}
                    onChange={() => onCheckboxChange(key)}
                  />
                  <strong style={{ marginLeft: '10px' }}>
                    {s.name}: Chapter {i + 1}
                  </strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className={`notif-badge ${isUrgent ? 'notif-urgent' : 'notif-safe'}`}>
                    {daysLeft} Days Left
                  </span>
                  <button
                    onClick={() => onDeleteChapter(s.id, i + 1)}
                    style={{
                      background: 'var(--urgent)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '11px',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })
        })}
      </div>
    </div>
  )
}

export default Schedule
