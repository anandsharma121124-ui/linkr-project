// src/components/ui/SettingsClient.tsx
'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { useSession } from 'next-auth/react'
import { Copy, Trash2, Plus, Loader2, Eye, EyeOff } from 'lucide-react'
import { format } from 'date-fns'

type User = { id: string; name: string | null; email: string | null; plan: string }
type ApiKey = { id: string; name: string; key: string; lastUsed: Date | null; createdAt: Date }

export function SettingsClient({ user, apiKeys: initialKeys }: { user: User; apiKeys: ApiKey[] }) {
  const { update } = useSession()
  const [name, setName] = useState(user.name || '')
  const [saving, setSaving] = useState(false)
  const [apiKeys, setApiKeys] = useState(initialKeys)
  const [showKey, setShowKey] = useState<Record<string, boolean>>({})
  const [creatingKey, setCreatingKey] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/settings/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      if (res.ok) {
        await update({ name })
        toast.success('Profile updated!')
      } else {
        toast.error('Failed to save')
      }
    } finally {
      setSaving(false)
    }
  }

  async function createApiKey(e: React.FormEvent) {
    e.preventDefault()
    if (!newKeyName.trim()) return
    setCreatingKey(true)
    try {
      const res = await fetch('/api/settings/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName }),
      })
      const data = await res.json()
      if (res.ok) {
        setApiKeys(prev => [data.apiKey, ...prev])
        setNewKeyName('')
        toast.success('API key created!')
      } else {
        toast.error(data.error)
      }
    } finally {
      setCreatingKey(false)
    }
  }

  async function deleteApiKey(id: string) {
    if (!confirm('Delete this API key? It will stop working immediately.')) return
    const res = await fetch(`/api/settings/api-keys/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setApiKeys(prev => prev.filter(k => k.id !== id))
      toast.success('API key deleted')
    }
  }

  function maskKey(key: string) {
    return key.slice(0, 12) + '•'.repeat(20) + key.slice(-4)
  }

  return (
    <div className="space-y-6">
      {/* Profile */}
      <section className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-sm">Profile</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Update your personal information</p>
        </div>
        <form onSubmit={saveProfile} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-1.5">Display Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-1.5">Email Address</label>
            <input
              value={user.email || ''}
              disabled
              className="w-full h-9 px-3 rounded-lg border border-input bg-muted text-sm text-muted-foreground cursor-not-allowed"
            />
            <p className="text-[10px] text-muted-foreground mt-1">Email cannot be changed</p>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-1.5">Current Plan</label>
            <div className="h-9 px-3 rounded-lg border border-input bg-muted flex items-center">
              <span className="text-sm font-semibold text-primary">{user.plan}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-4 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2 transition-colors"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            Save Changes
          </button>
        </form>
      </section>

      {/* API Keys */}
      <section className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-sm">API Keys</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Use these to access the Linkr API programmatically</p>
        </div>
        <div className="p-5">
          {/* Create new key */}
          <form onSubmit={createApiKey} className="flex gap-2 mb-4">
            <input
              placeholder="Key name (e.g. production)"
              value={newKeyName}
              onChange={e => setNewKeyName(e.target.value)}
              className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              disabled={creatingKey || !newKeyName}
              className="h-9 px-3 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1.5 transition-colors"
            >
              {creatingKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Create
            </button>
          </form>

          {apiKeys.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No API keys yet</p>
          ) : (
            <div className="space-y-2">
              {apiKeys.map(key => (
                <div key={key.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold">{key.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                      {showKey[key.id] ? key.key : maskKey(key.key)}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Created {format(new Date(key.createdAt), 'MMM d, yyyy')}
                      {key.lastUsed && ` · Last used ${format(new Date(key.lastUsed), 'MMM d')}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setShowKey(p => ({ ...p, [key.id]: !p[key.id] }))}
                      className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showKey[key.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => { navigator.clipboard.writeText(key.key); toast.success('Copied!') }}
                      className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteApiKey(key.id)}
                      className="p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-950/50 text-muted-foreground hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <p className="text-[11px] text-muted-foreground font-mono">
              Authorization: Bearer {'<your-api-key>'}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">Use in the Authorization header for all API requests</p>
          </div>
        </div>
      </section>
    </div>
  )
}
