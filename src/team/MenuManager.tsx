import { useState, type FormEvent } from 'react'
import { Plus, Star, Trash2 } from 'lucide-react'
import { cx, money } from '../lib/format'
import { CATEGORIES, itemImage, type Category, type MenuItem } from '../lib/menu'
import { addMenuItem, deleteMenuItem, updateMenuItem } from '../lib/team'

export function MenuManager({
  token,
  items,
  isOwner,
  onChange,
}: {
  token: string
  items: MenuItem[]
  isOwner: boolean
  onChange: () => Promise<void>
}) {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [adding, setAdding] = useState(false)

  const run = async (id: string, fn: () => Promise<void>) => {
    setBusy(id)
    setError('')
    try {
      await fn()
      await onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the change.')
    } finally {
      setBusy('')
    }
  }

  const list = filter === 'all' ? items : items.filter((i) => i.category === filter)
  const soldOut = items.filter((i) => !i.available).length

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Menu</h1>
          <p className="text-sm text-ink-soft">
            {items.length} items, {soldOut} sold out. Turning an item off hides the Add button on the website right away.
          </p>
        </div>
        {isOwner && (
          <button onClick={() => setAdding((v) => !v)} className="btn btn-primary h-10">
            <Plus size={16} /> Add item
          </button>
        )}
      </div>

      {adding && isOwner && (
        <AddItemForm
          onCancel={() => setAdding(false)}
          onSave={(item) =>
            run('new', async () => {
              await addMenuItem(token, item)
              setAdding(false)
            })
          }
          busy={busy === 'new'}
        />
      )}

      {error && <p className="mb-4 rounded-lg bg-chili/10 p-3 text-sm text-chili">{error}</p>}

      <div className="mb-4 flex flex-wrap gap-1.5">
        {[{ id: 'all' as const, label: 'All' }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={cx('rounded-full px-3.5 py-1.5 text-sm', filter === c.id ? 'bg-ink text-white' : 'bg-white text-ink-soft hover:text-ink')}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {list.map((item) => {
          const img = itemImage(item)
          return (
            <div key={item.id} className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 last:border-0">
              <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-mist">{img && <img src={img} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-40 flex-1">
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-ink-soft">{CATEGORIES.find((c) => c.id === item.category)?.label}</p>
              </div>
              {isOwner ? (
                <PriceEditor value={item.price} disabled={busy === item.id} onSave={(price) => run(item.id, () => updateMenuItem(token, item.id, { price }))} />
              ) : (
                <span className="w-24 text-right font-medium">{money(item.price)}</span>
              )}
              {isOwner && (
                <button
                  onClick={() => run(item.id, () => updateMenuItem(token, item.id, { featured: !item.featured }))}
                  className={cx('grid size-9 place-items-center rounded-full hover:bg-mist', item.featured ? 'text-calamansi' : 'text-line')}
                  aria-label={item.featured ? `Remove ${item.name} from best sellers` : `Mark ${item.name} as a best seller`}
                  title="Best seller"
                >
                  <Star size={18} fill={item.featured ? 'currentColor' : 'none'} />
                </button>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={item.available}
                  disabled={busy === item.id}
                  onChange={() => run(item.id, () => updateMenuItem(token, item.id, { available: !item.available }))}
                />
                <span className="relative h-6 w-10 rounded-full bg-line transition-colors peer-checked:bg-leaf peer-focus-visible:ring-2 peer-focus-visible:ring-leaf/40 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                <span className={cx('w-16', item.available ? 'text-leaf' : 'text-chili')}>{item.available ? 'On' : 'Sold out'}</span>
              </label>
              {isOwner && (
                <button
                  onClick={() => window.confirm(`Delete ${item.name} from the menu? This cannot be undone.`) && run(item.id, () => deleteMenuItem(token, item.id))}
                  className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-chili/10 hover:text-chili"
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PriceEditor({ value, onSave, disabled }: { value: number; onSave: (v: number) => void; disabled: boolean }) {
  const [draft, setDraft] = useState(String(value))
  const changed = Number(draft) !== value && Number(draft) >= 0 && draft !== ''
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (changed) onSave(Number(draft))
      }}
      className="flex items-center gap-1.5"
    >
      <span className="text-sm text-ink-soft">₱</span>
      <input
        className="field h-9 w-20 px-2 text-right"
        type="number"
        min={0}
        step={1}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        aria-label="Price in pesos"
        disabled={disabled}
      />
      {changed && (
        <button className="btn btn-primary h-9 px-3 text-xs" disabled={disabled}>
          Save
        </button>
      )}
    </form>
  )
}

function AddItemForm({
  onSave,
  onCancel,
  busy,
}: {
  onSave: (item: Omit<MenuItem, 'featured' | 'sort_order'>) => void
  onCancel: () => void
  busy: boolean
}) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Category>('coffee')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const id = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    onSave({ id, name: name.trim(), category, price: Number(price), description: description.trim(), image_url: image.trim() || null, available: true })
  }

  return (
    <form onSubmit={submit} className="mb-6 grid gap-4 rounded-xl border border-line bg-white p-5 md:grid-cols-2">
      <label className="block">
        <span className="label">Name</span>
        <input className="field" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="label">Category</span>
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Price (₱)</span>
          <input className="field" required type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
      </div>
      <label className="block md:col-span-2">
        <span className="label">Short description</span>
        <input className="field" maxLength={140} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <label className="block md:col-span-2">
        <span className="label">
          Photo link <span className="font-normal text-ink-soft">(optional, an image URL)</span>
        </span>
        <input className="field" type="url" placeholder="https://images.unsplash.com/photo-…" value={image} onChange={(e) => setImage(e.target.value)} />
      </label>
      <div className="flex gap-2 md:col-span-2">
        <button disabled={busy} className="btn btn-primary">
          {busy ? 'Saving…' : 'Save item'}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-ghost">
          Cancel
        </button>
      </div>
    </form>
  )
}
