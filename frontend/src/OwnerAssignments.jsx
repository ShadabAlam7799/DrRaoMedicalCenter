import React, { useEffect, useState } from 'react'
import { Check, RotateCcw, Save } from 'lucide-react'
import { api, Banner, Btn, colors, Spin, Title } from './ui'

export default function OwnerAssignments({ cfg }) {
  const [saved, setSaved] = useState(null)
  const [rules, setRules] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function load() {
    setError('')
    try {
      const data = await api('owner-assignments')
      setSaved(data)
      setRules(data.rules)
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function edit(next) {
    setSuccess(false)
    setError('')
    setRules(next)
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const data = await api('owner-assignments', { version: saved.version, rules })
      setSaved({ ...saved, ...data })
      setRules(data.rules)
      setSuccess(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  if (!saved)
    return error ? (
      <Banner warn>
        {error}{' '}
        <button className="link" onClick={load}>
          Retry
        </button>
      </Banner>
    ) : (
      <Spin />
    )

  const brands = Object.entries(cfg.brands)
  const matches = (other) =>
    brands.every(([id]) => cfg.kinds.every((kind) => rules[id][kind] === other[id][kind]))
  const dirty = !matches(saved.rules)
  const valid = brands.every(([id]) => cfg.kinds.every((kind) => rules[id][kind].trim()))
  const names = [...new Set(Object.values(saved.rules).flatMap(Object.values))]
  const grid = 'grid gap-4 md:grid-cols-[1fr_repeat(3,minmax(0,1.45fr))] items-center px-5 sm:px-6'

  return (
    <>
      <Title
        name="Owner assignments"
        desc="Choose who receives new enquiries and accepted referrals at each brand."
      />
      <form className="panel max-w-6xl" onSubmit={save}>
        <fieldset disabled={saving} className="min-w-0">
          <div className="card-head">
            <div>
              <h2>Assignment rules</h2>
              <p className="hint mt-1">Enter a person or desk name, or choose a saved name.</p>
            </div>
            <Btn
              icon={RotateCcw}
              disabled={matches(saved.defaults)}
              onClick={() => edit(saved.defaults)}
            >
              Restore defaults
            </Btn>
          </div>
          <datalist id="owner-names">
            {names.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <div
            className={
              grid +
              ' hidden md:grid py-4 border-y border-slate-100 bg-slate-50 text-slate-600 font-medium'
            }
          >
            <span>Enquiry type</span>
            {brands.map(([id, brand]) => (
              <span key={id} className="flex items-center gap-2">
                <i className="dot" style={{ background: colors[id] }} />
                {brand}
              </span>
            ))}
          </div>
          {cfg.kinds.map((kind) => (
            <div key={kind} className={grid + ' py-5 md:py-4 border-b border-slate-100'}>
              <h3 className="md:text-[13px] md:font-medium">{kind}</h3>
              {brands.map(([id, brand]) => {
                const name = rules[id][kind]
                return (
                  <label key={id} className="field">
                    <span className="md:hidden">{brand}</span>
                    <input
                      aria-label={brand + ' · ' + kind}
                      dir="auto"
                      list="owner-names"
                      autoComplete="off"
                      required
                      maxLength={64}
                      value={name}
                      aria-invalid={!name.trim()}
                      className={
                        'scroll-mb-36 ' +
                        (name !== saved.rules[id][kind] ? 'ring-1 ring-teal-500' : '')
                      }
                      onChange={(e) =>
                        edit({
                          ...rules,
                          [id]: { ...rules[id], [kind]: e.target.value },
                        })
                      }
                    />
                    {!name.trim() && <small className="text-red-700">Enter an owner.</small>}
                  </label>
                )
              })}
            </div>
          ))}
          <div className="sticky bottom-0 bg-white rounded-b-xl shadow-[0_-1px_0_#f1f5f9]">
            {error && (
              <div className="px-5 pt-4">
                <Banner warn>
                  {error}{' '}
                  <button type="button" className="link" onClick={() => location.reload()}>
                    Reload saved rules
                  </button>
                </Banner>
              </div>
            )}
            <div className="card-head">
              <div role="status">
                {success ? (
                  <span className="flex items-center gap-2 text-teal-700 font-medium">
                    <Check size={16} /> Assignment rules saved
                  </span>
                ) : dirty ? (
                  <span className="font-medium text-amber-700">
                    {valid ? 'Unsaved changes' : 'Every enquiry type needs an owner.'}
                  </span>
                ) : (
                  <span className="hint">Existing enquiries keep their current owners.</span>
                )}
              </div>
              <div className="flex gap-2">
                <Btn disabled={!dirty} onClick={() => edit(saved.rules)}>
                  Discard
                </Btn>
                <Btn kind="primary" icon={Save} type="submit" disabled={!dirty || !valid || saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </Btn>
              </div>
            </div>
          </div>
        </fieldset>
      </form>
    </>
  )
}
