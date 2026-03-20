function Dashboard({ subjects, onGeneratePlan, onDeleteSubject }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h2 style={{ margin: 0 }}>Dashboard</h2>
        <button
          className={`btn-gen ${subjects.length > 0 ? 'active' : ''}`}
          onClick={onGeneratePlan}
        >
          Generate AI Plan
        </button>
      </div>
      <div id="subjectList" style={{ marginTop: '25px' }}>
        {subjects.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              color: 'var(--text-muted)',
              border: '2px dashed #e2e8f0',
              padding: '40px',
              borderRadius: '15px',
            }}
          >
            Add subjects on the left to begin your journey.
          </div>
        ) : (
          subjects.map((s) => (
            <div
              key={s.id}
              style={{
                padding: '15px',
                marginBottom: '10px',
                background: 'var(--task-bg)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <span
                  className="subject-dot"
                  style={{ background: s.color }}
                ></span>
                <span style={{ fontWeight: 600 }}>{s.name}</span>
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px', marginRight: '10px' }}>
                {s.chaps} Chaps
              </span>
              <button
                onClick={() => onDeleteSubject(s.id)}
                style={{
                  background: 'var(--urgent)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '12px',
                }}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Dashboard
