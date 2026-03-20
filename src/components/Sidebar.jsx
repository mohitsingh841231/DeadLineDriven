function Sidebar({
  subjName,
  setSubjName,
  subjChapters,
  setSubjChapters,
  subjDate,
  setSubjDate,
  onAddSubject,
}) {
  return (
    <aside className="sidebar card">
      <h2>New Subject</h2>

      <label>Subject Name</label>
      <input
        type="text"
        value={subjName}
        onChange={(e) => setSubjName(e.target.value)}
        placeholder="e.g. Data Structures"
      />

      <label>Chapters</label>
      <input
        type="number"
        value={subjChapters}
        onChange={(e) => setSubjChapters(parseInt(e.target.value) || 1)}
        min="1"
      />

      <label>Due Date</label>
      <input
        type="date"
        value={subjDate}
        onChange={(e) => setSubjDate(e.target.value)}
      />

      <button className="btn-add" onClick={onAddSubject}>
        Add Subject
      </button>
    </aside>
  )
}

export default Sidebar
