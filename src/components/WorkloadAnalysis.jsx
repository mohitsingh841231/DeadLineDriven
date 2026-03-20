import { useState } from 'react'

function WorkloadAnalysis({ subjects, checkedItems, onClearAll, onDeleteSubject }) {
  const [sortOrder, setSortOrder] = useState('desc')

  const calculateSubjectProgress = (subjId, chaps) => {
    let checked = 0
    for (let i = 1; i <= chaps; i++) {
      if (checkedItems[`${subjId}-${i}`]) checked++
    }
    return chaps === 0 ? 0 : Math.round((checked / chaps) * 100)
  }

  const calculateProgress = () => {
    const totalTasks = subjects.reduce((sum, s) => sum + s.chaps, 0)
    if (totalTasks === 0) return 0
    const checkedCount = Object.values(checkedItems).filter(Boolean).length
    return Math.round((checkedCount / totalTasks) * 100)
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
  const totalProgress = calculateProgress()

  return (
    <>
      <div className="card" style={{
        boxShadow: '0 0px 45px 6px rgb(18, 19, 20), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
      }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '20px' }}>Workload Analysis</h2>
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
        </div>

        <div className="visual-graph">
          {sortedSubjects.map((s) => {
            return (
              <div key={s.id} className="bar-wrapper">
                <span className="bar-label">{s.progress}%</span>
                <div className="bar">
                  <div
                    className="bar-fill-inner"
                    style={{ background: s.color, height: `${s.progress}%` }}
                  ></div>
                </div>
                <span className="bar-title">{s.name}</span>
              </div>
            )
          })}
        </div>

        <div style={{ marginTop: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-muted)' }}>
              PREPARATION PROGRESS
            </span>
            <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{totalProgress}%</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-fill" style={{ width: `${totalProgress}%` }}></div>
          </div>
        </div>
      </div>
    </>
  )
}

export default WorkloadAnalysis
