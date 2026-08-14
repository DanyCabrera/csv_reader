import fs from 'fs'

interface CsvReaderResult {
    error: boolean
    message: string
    data?: {
        headers: string[]
        rows: string[][]
    }
}


function read(path: string): CsvReaderResult {
    // 1. Validate the path
    if (!path ||!fs.existsSync(path)) {
        return {
            error: true,
            message: `File ${path} not found`
        }
    }

    // 2. Validate the file type
    if (path.split('.').pop() !== 'csv') {
        return {
            error: true,
            message: `File ${path} is not a CSV file`
        }
    }

    // 3. Read the file
    const fileContent = fs.readFileSync(path, 'utf8')
    const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== '')

    if (lines.length === 0) {
        return {
            error: false,
            message: `File ${path} read successfully`,
            data: { headers: [], rows: [] }
        }
    }

    const headers = parseCsvLine(lines[0]).filter(header => header.trim() !== '')
    const rows = lines.slice(1).map(line => parseCsvLine(line))

    return {
        error: false,
        message: `File ${path} read successfully`,
        data: { headers, rows }
    }
}

function parseCsvLine(line: string): string[] {
    const fields: string[] = []
    let current = ''
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
        const char = line[i]

        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"'
                i++
            } else {
                inQuotes = !inQuotes
            }
        } else if (char === ',' && !inQuotes) {
            fields.push(current)
            current = ''
        } else {
            current += char
        }
    }

    fields.push(current)
    return fields
}

export default { read }