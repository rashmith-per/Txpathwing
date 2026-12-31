/** Approved organizations, the training centre first, and the admins of each. */
export default function Organizations({ rows, busy, onAddAdmin, onToggleAdmin }) {
  const submit = async (event, organization) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (await onAddAdmin(organization, Object.fromEntries(new FormData(form)))) form.reset();
  };

  const ordered = [...rows].sort((a, b) => Number(b.is_training_centre) - Number(a.is_training_centre));

  return ordered.map((organization) => (
    <article key={organization.id} className="card">
      <h3>
        {organization.name}
        {organization.is_training_centre && <span className="tag">My training centre</span>}
      </h3>
      {organization.email && <p>{organization.email} · {organization.phone}</p>}

      {organization.admins.length === 0 && <p>No admin yet.</p>}
      <ul>
        {organization.admins.map((admin) => (
          <li key={admin.id}>
            <span>
              <strong>{admin.full_name}</strong> {admin.email} · {admin.public_id}
              {!admin.is_active && " · inactive"}
            </span>
            <button type="button" className="plain" disabled={busy} onClick={() => onToggleAdmin(admin)}>
              {admin.is_active ? "Deactivate" : "Activate"}
            </button>
          </li>
        ))}
      </ul>

      <form className="row" onSubmit={(event) => submit(event, organization)}>
        <input name="full_name" placeholder="Admin name" required minLength={2} maxLength={150} />
        <input name="email" type="email" placeholder="Admin email" required />
        <input name="phone" type="tel" placeholder="Phone (optional)" maxLength={20} />
        <button type="submit" disabled={busy}>Add admin</button>
      </form>
    </article>
  ));
}
