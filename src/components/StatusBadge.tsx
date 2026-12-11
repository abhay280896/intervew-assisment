export default function StatusBadge({ eligible }: { eligible: boolean }) {
  return (
    <span className={`status-pill ${eligible ? 'eligible' : 'rejected'}`}>
      <span />
      {eligible ? 'Eligible' : 'Not Eligible'}
    </span>
  )
}
