import { useEffect, useRef, useState } from 'react'
import { formatCurrency } from '../lib/format'
import { parseTransactionsCsv, rowsToImportPayload } from '../lib/csvParser'
import { categorizeDescriptions } from '../services/ai'
import { importTransactions } from '../services/transactions'

export default function CsvImportModal({ open, onClose, onImported }) {
  const fileInputRef = useRef(null)
  const [filename, setFilename] = useState('')
  const [rows, setRows] = useState([])
  const [parseError, setParseError] = useState('')
  const [categorizing, setCategorizing] = useState(false)
  const [categorizeError, setCategorizeError] = useState('')
  const [categorizeMessage, setCategorizeMessage] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')

  const validRows = rows.filter((row) => row.status === 'Valid')
  const invalidRows = rows.filter((row) => row.status === 'Invalid')

  useEffect(() => {
    if (!open) {
      setFilename('')
      setRows([])
      setParseError('')
      setCategorizing(false)
      setCategorizeError('')
      setCategorizeMessage('')
      setImporting(false)
      setImportError('')
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }, [open])

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setFilename(file.name)
    setParseError('')
    setCategorizeError('')
    setCategorizeMessage('')
    setImportError('')

    try {
      const text = await file.text()
      const parsed = parseTransactionsCsv(text)

      if (parsed.error) {
        setRows([])
        setParseError(parsed.error)
        return
      }

      setRows(parsed.rows)
      await categorizeRows(parsed.rows)
    } catch (err) {
      setRows([])
      setParseError(err.message || 'Failed to read the CSV file.')
    }
  }

  const categorizeRows = async (parsedRows) => {
    const valid = parsedRows.filter((row) => row.status === 'Valid')
    if (!valid.length) return

    setCategorizing(true)
    setCategorizeError('')
    setCategorizeMessage('')

    try {
      const descriptions = valid.map((row) => row.description)
      const response = await categorizeDescriptions(descriptions)
      const categoryMap = Object.fromEntries(
        response.results.map((item) => [item.description, item.category]),
      )

      setRows((current) =>
        current.map((row) =>
          row.status === 'Valid'
            ? { ...row, category: categoryMap[row.description] || 'Other' }
            : row,
        ),
      )

      if (response.message) {
        setCategorizeMessage(response.message)
      }
    } catch (err) {
      setCategorizeError(
        `${err.message} Categories were set to "Other". You can retry categorization or continue importing.`,
      )
      setRows((current) =>
        current.map((row) =>
          row.status === 'Valid' ? { ...row, category: 'Other' } : row,
        ),
      )
    } finally {
      setCategorizing(false)
    }
  }

  const handleRetryCategorization = async () => {
    await categorizeRows(rows)
  }

  const handleImport = async () => {
    setImportError('')
    setImporting(true)

    try {
      const payload = rowsToImportPayload(rows)
      const result = await importTransactions(payload)
      onImported(result.message)
      onClose()
    } catch (err) {
      setImportError(err.message)
    } finally {
      setImporting(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Import CSV</h2>
            <p className="mt-1 text-sm text-slate-400">
              Upload a CSV with columns: date, description, amount, type
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-6 py-5" style={{ maxHeight: 'calc(90vh - 180px)' }}>
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-emerald-500"
            />
            {filename && (
              <p className="mt-3 text-sm text-slate-400">
                Selected file: <span className="text-slate-200">{filename}</span>
              </p>
            )}
          </div>

          {parseError && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {parseError}
            </div>
          )}

          {rows.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Total rows" value={rows.length} />
              <StatCard label="Valid rows" value={validRows.length} tone="ok" />
              <StatCard label="Invalid rows" value={invalidRows.length} tone={invalidRows.length ? 'warn' : 'default'} />
            </div>
          )}

          {categorizing && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              Categorizing {validRows.length} transaction{validRows.length === 1 ? '' : 's'} with AI…
            </div>
          )}

          {categorizeMessage && (
            <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-200">
              {categorizeMessage}
            </div>
          )}

          {categorizeError && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              {categorizeError}
              <button
                type="button"
                onClick={handleRetryCategorization}
                disabled={categorizing || !validRows.length}
                className="ml-3 font-medium text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
              >
                Retry categorization
              </button>
            </div>
          )}

          {validRows.length > 0 && (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-100">
              You are importing {validRows.length} transaction{validRows.length === 1 ? '' : 's'}.
              Some may already exist.
            </div>
          )}

          {importError && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {importError}
            </div>
          )}

          {rows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-950/80 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {rows.map((row) => (
                    <tr key={`${row.rowNumber}-${row.description}`} className="text-slate-200">
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.transaction_date || '—'}
                      </td>
                      <td className="px-4 py-3">{row.description || '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.amount != null ? formatCurrency(row.amount) : '—'}
                      </td>
                      <td className="px-4 py-3 capitalize">{row.type || '—'}</td>
                      <td className="px-4 py-3">{row.category || (row.status === 'Valid' ? '…' : '—')}</td>
                      <td className="px-4 py-3">
                        {row.status === 'Valid' ? (
                          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                            Valid
                          </span>
                        ) : (
                          <span
                            className="rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400"
                            title={row.errors.join(', ')}
                          >
                            Invalid
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {invalidRows.length > 0 && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-200">
              Invalid rows will not be imported.
              {invalidRows.slice(0, 5).map((row) => (
                <p key={row.rowNumber} className="mt-1 text-xs text-red-300">
                  Row {row.rowNumber}: {row.errors.join(', ')}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={importing || categorizing || !validRows.length}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importing ? 'Importing…' : 'Import transactions'}
          </button>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, tone = 'default' }) {
  const toneClasses = {
    default: 'text-slate-100',
    ok: 'text-emerald-400',
    warn: 'text-amber-400',
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${toneClasses[tone]}`}>{value}</p>
    </div>
  )
}
