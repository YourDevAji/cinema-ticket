import { useMemo, useState } from 'react';

/**
 * Reusable data table with client-side pagination and column-level search.
 * - columns: [{ key, label, render?, searchable? }]
 * - data: array of objects
 */
export default function DataTable({ title, columns, data = [], pageSize = 5, actions }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [columnFilters, setColumnFilters] = useState({});

  const filtered = useMemo(() => {
    // Helper function to safely convert values to string for searching
    const valueToString = (val) => {
      if (val == null) return '';
      if (typeof val === 'object') {
        // Handle objects - try to extract meaningful string values
        if (val.name) return val.name;
        if (val.categoryType) return val.categoryType;
        if (val.id) return String(val.id);
        return JSON.stringify(val);
      }
      return String(val);
    };

    return data
      .filter((row) =>
        search
          ? Object.values(row || {})
              .map(valueToString)
              .join(' ')
              .toLowerCase()
              .includes(search.toLowerCase())
          : true
      )
      .filter((row) =>
        Object.entries(columnFilters).every(([key, value]) => {
          if (!value) return true;
          const cellValue = row?.[key];
          return valueToString(cellValue)
            .toLowerCase()
            .includes(String(value).toLowerCase());
        })
      );
  }, [data, search, columnFilters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageData = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page, pageSize]);

  const setColumnFilter = (key, value) => {
    setPage(1);
    setColumnFilters((prev) => ({ ...prev, [key]: value }));
  };

  const goTo = (next) => setPage(Math.min(Math.max(1, next), totalPages));

  return (
    <div className="card table-card">
      <div className="table-head">
        <div>
          <p className="eyebrow">{title || 'Records'}</p>
          <h3>
            {filtered.length} item{filtered.length === 1 ? '' : 's'}
          </h3>
        </div>
        <div className="table-controls">
          <input
            className="table-search"
            placeholder="Global search across all columns"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>
                  <div className="th">
                    <span>{col.label}</span>
                    {col.searchable !== false && (
                      <input
                        className="th-input"
                        placeholder="Filter"
                        value={columnFilters[col.key] || ''}
                        onChange={(e) => setColumnFilter(col.key, e.target.value)}
                      />
                    )}
                  </div>
                </th>
              ))}
              {actions ? <th className="th-actions">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 && (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="empty">
                  No data found.
                </td>
              </tr>
            )}
            {pageData.map((row, idx) => (
              <tr key={row.id || idx}>
                {columns.map((col) => {
                  const cellValue = row[col.key];
                  // If there's a custom render function, use it
                  if (col.render) {
                    return <td key={col.key}>{col.render(row)}</td>;
                  }
                  // Otherwise, safely convert to string
                  let displayValue = '';
                  if (cellValue != null) {
                    if (typeof cellValue === 'object') {
                      // Handle objects - extract meaningful values
                      if (cellValue.name) displayValue = cellValue.name;
                      else if (cellValue.categoryType) displayValue = cellValue.categoryType;
                      else if (cellValue.id) displayValue = String(cellValue.id);
                      else displayValue = '[Object]';
                    } else {
                      displayValue = String(cellValue);
                    }
                  }
                  return <td key={col.key}>{displayValue}</td>;
                })}
                {actions ? <td className="actions-cell">{actions(row)}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span className="muted small">
          Page {page} of {totalPages}
        </span>
        <div className="pagination-controls">
          <button className="ghost small" onClick={() => goTo(1)} disabled={page === 1}>
            « First
          </button>
          <button className="ghost small" onClick={() => goTo(page - 1)} disabled={page === 1}>
            ‹ Prev
          </button>
          <button className="ghost small" onClick={() => goTo(page + 1)} disabled={page === totalPages}>
            Next ›
          </button>
          <button className="ghost small" onClick={() => goTo(totalPages)} disabled={page === totalPages}>
            Last »
          </button>
        </div>
      </div>
    </div>
  );
}

