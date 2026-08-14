const REQUIRED_COLUMNS = ['date', 'description', 'amount', 'type']

function stripBom(text) {
  return text.replace(/^\uFEFF/, '')
}

function parseCsvLine(line) {
  const values = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

function normalizeHeader(value) {
  return stripBom(value).trim().toLowerCase()
}

function normalizeType(value) {
  const cleaned = value.trim().toLowerCase()
  if (cleaned === 'income') return 'income'
  if (cleaned === 'expense') return 'expense'
  return null
}

function parseAmount(value) {
  const cleaned = value.replace(/[₹$,]/g, '').trim()
  const amount = Number(cleaned)
  if (Number.isNaN(amount) || amount <= 0) {
    return null
  }
  return amount
}

function parseDate(value) {
  const cleaned = value.trim()

  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    const date = new Date(`${cleaned}T00:00:00`)
    return Number.isNaN(date.getTime()) ? null : cleaned
  }

  const slashMatch = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (slashMatch) {
    const [, part1, part2, year] = slashMatch
    const monthFirst = `${year}-${part1.padStart(2, '0')}-${part2.padStart(2, '0')}`
    const dayFirst = `${year}-${part2.padStart(2, '0')}-${part1.padStart(2, '0')}`

    for (const candidate of [monthFirst, dayFirst]) {
      const date = new Date(`${candidate}T00:00:00`)
      if (!Number.isNaN(date.getTime())) {
        return candidate
      }
    }
  }

  return null
}

function mapHeaders(headers) {
  const mapping = {}
  headers.forEach((header, index) => {
    mapping[normalizeHeader(header)] = index
  })
  return mapping
}

function getCell(cells, headerMap, columnName) {
  const index = headerMap[columnName]
  if (index === undefined) return ''
  return cells[index] ?? ''
}

function validateRow(row) {
  const errors = []

  if (!row.transaction_date) errors.push('Invalid date')
  if (!row.description) errors.push('Description is required')
  if (row.amount == null) errors.push('Amount must be greater than 0')
  if (!row.type) errors.push('Type must be income or expense')

  return errors
}

export function parseTransactionsCsv(text) {
  const cleaned = stripBom(text).trim()
  if (!cleaned) {
    return {
      rows: [],
      validCount: 0,
      invalidCount: 0,
      error: 'The CSV file is empty.',
    }
  }

  const lines = cleaned.split(/\r?\n/).filter((line) => line.trim())
  if (lines.length < 2) {
    return {
      rows: [],
      validCount: 0,
      invalidCount: 0,
      error: 'The CSV must include a header row and at least one data row.',
    }
  }

  const headers = parseCsvLine(lines[0]).map(normalizeHeader)
  const headerMap = mapHeaders(headers)
  const missingColumns = REQUIRED_COLUMNS.filter((column) => headerMap[column] === undefined)

  if (missingColumns.length > 0) {
    return {
      rows: [],
      validCount: 0,
      invalidCount: 0,
      error: `Missing required columns: ${missingColumns.join(', ')}`,
    }
  }

  const rows = lines.slice(1).map((line, index) => {
    const cells = parseCsvLine(line)
    const row = {
      rowNumber: index + 2,
      transaction_date: parseDate(getCell(cells, headerMap, 'date')),
      description: getCell(cells, headerMap, 'description').trim(),
      amount: parseAmount(getCell(cells, headerMap, 'amount')),
      type: normalizeType(getCell(cells, headerMap, 'type')),
      category: '',
      status: 'Valid',
      errors: [],
    }

    row.errors = validateRow(row)
    row.status = row.errors.length ? 'Invalid' : 'Valid'
    return row
  })

  const validCount = rows.filter((row) => row.status === 'Valid').length
  const invalidCount = rows.length - validCount

  return {
    rows,
    validCount,
    invalidCount,
    error: null,
  }
}

export function rowsToImportPayload(rows) {
  return rows
    .filter((row) => row.status === 'Valid')
    .map((row) => ({
      amount: row.amount,
      type: row.type,
      category: row.category || 'Other',
      description: row.description,
      transaction_date: row.transaction_date,
    }))
}
