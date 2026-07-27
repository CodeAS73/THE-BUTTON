/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { dataDictionary, getTablesList } from '../data/dataDictionary';
import { Search, Filter, BookOpen, Download, HelpCircle, Check, AlertCircle, RefreshCw } from 'lucide-react';

export default function DataDictionaryViewer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTable, setSelectedTable] = useState('all');
  const [filterPk, setFilterPk] = useState(false);
  const [filterFk, setFilterFk] = useState(false);
  const [filterNullable, setFilterNullable] = useState(false);

  const tables = getTablesList();

  const filteredEntries = dataDictionary.filter(entry => {
    // Category match
    const tableMatches = selectedTable === 'all' || entry.tableName === selectedTable;
    
    // Key flags match
    const pkMatches = !filterPk || entry.isPk;
    const fkMatches = !filterFk || entry.isFk;
    const nullableMatches = !filterNullable || entry.isNullable;

    // Search query match
    const searchLower = searchTerm.toLowerCase();
    const searchMatches = 
      entry.tableName.toLowerCase().includes(searchLower) ||
      entry.columnName.toLowerCase().includes(searchLower) ||
      entry.dataType.toLowerCase().includes(searchLower) ||
      entry.description.toLowerCase().includes(searchLower);

    return tableMatches && pkMatches && fkMatches && nullableMatches && searchMatches;
  });

  const downloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataDictionary, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "safebuy_identity_data_dictionary.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedTable('all');
    setFilterPk(false);
    setFilterFk(false);
    setFilterNullable(false);
  };

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs h-full" id="data_dictionary_container">
      {/* Search and control header */}
      <div className="p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-indigo-600" />
          <div>
            <h3 className="font-semibold text-slate-900 font-sans">Corporate Data Dictionary</h3>
            <p className="text-xs text-slate-500 font-sans">Detailed documentation specifying types, constraints, default values, and business purposes of every database field.</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 w-full md:w-auto self-stretch md:self-auto justify-end">
          <button
            onClick={downloadJson}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Dictionary JSON</span>
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="p-4 border-b border-slate-200 flex flex-wrap gap-4 items-center bg-white">
        {/* Search Input */}
        <div className="relative shrink-0 w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search columns or descriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-3 py-1.5 w-full text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
          />
        </div>

        {/* Table Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 font-sans uppercase">Table:</span>
          <select
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            className="border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-700 font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="all">-- All Tables --</option>
            {tables.map(table => (
              <option key={table} value={table}>{table}</option>
            ))}
          </select>
        </div>

        {/* Flag Toggles */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 font-sans cursor-pointer">
            <input
              type="checkbox"
              checked={filterPk}
              onChange={(e) => setFilterPk(e.target.checked)}
              className="rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
            />
            Primary Key (PK)
          </label>

          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 font-sans cursor-pointer">
            <input
              type="checkbox"
              checked={filterFk}
              onChange={(e) => setFilterFk(e.target.checked)}
              className="rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
            />
            Foreign Key (FK)
          </label>

          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 font-sans cursor-pointer">
            <input
              type="checkbox"
              checked={filterNullable}
              onChange={(e) => setFilterNullable(e.target.checked)}
              className="rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
            />
            Nullable
          </label>
        </div>

        {/* Reset button */}
        {(searchTerm || selectedTable !== 'all' || filterPk || filterFk || filterNullable) && (
          <button
            onClick={handleResetFilters}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
          >
            <RefreshCw className="h-3 w-3" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Dictionary Table */}
      <div className="flex-1 overflow-auto bg-slate-50/20">
        {filteredEntries.length > 0 ? (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-sans text-xs font-bold text-slate-500 tracking-wider">
                <th className="px-5 py-3 font-semibold">Table</th>
                <th className="px-5 py-3 font-semibold">Column Name</th>
                <th className="px-5 py-3 font-semibold">Data Type</th>
                <th className="px-5 py-3 font-semibold text-center">Attributes</th>
                <th className="px-5 py-3 font-semibold">Default</th>
                <th className="px-5 py-3 font-semibold max-w-sm">Business Purpose & Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {filteredEntries.map((entry, index) => (
                <tr key={`${entry.tableName}-${entry.columnName}`} className="hover:bg-slate-50/50 bg-white transition-colors">
                  {/* Table Column */}
                  <td className="px-5 py-3.5 font-bold text-slate-900 font-mono">
                    {entry.tableName}
                  </td>
                  
                  {/* Column Name */}
                  <td className="px-5 py-3.5 font-semibold text-indigo-600">
                    {entry.columnName}
                  </td>
                  
                  {/* Data Type */}
                  <td className="px-5 py-3.5 text-slate-500 font-medium">
                    {entry.dataType}
                  </td>
                  
                  {/* Key Constraints attributes */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-center gap-1 font-sans">
                      {entry.isPk && (
                        <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] px-1.5 py-0.5 rounded-sm font-bold tracking-tight">
                          PK
                        </span>
                      )}
                      {entry.isFk && (
                        <span
                          title={`Foreign Key mapping to table: ${entry.fkTable}.${entry.fkColumn}`}
                          className="bg-indigo-100 text-indigo-800 border border-indigo-200 text-[10px] px-1.5 py-0.5 rounded-sm font-bold tracking-tight cursor-help"
                        >
                          FK
                        </span>
                      )}
                      {entry.isUnique && (
                        <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] px-1.5 py-0.5 rounded-sm font-bold tracking-tight">
                          UQ
                        </span>
                      )}
                      {!entry.isNullable && (
                        <span className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] px-1.5 py-0.5 rounded-sm font-bold tracking-tight">
                          NN
                        </span>
                      )}
                      {entry.isNullable && (
                        <span className="text-slate-300 text-[10px] font-medium italic">null</span>
                      )}
                    </div>
                  </td>

                  {/* Default Value */}
                  <td className="px-5 py-3.5 text-slate-400">
                    {entry.defaultValue}
                  </td>

                  {/* Business Description */}
                  <td className="px-5 py-3.5 max-w-sm font-sans text-xs text-slate-600 leading-relaxed font-normal">
                    {entry.description}
                    {entry.isFk && entry.fkTable && (
                      <div className="mt-1 font-mono text-[10px] text-indigo-500 bg-indigo-50/50 px-2 py-0.5 rounded border border-indigo-50/80 inline-block">
                        References: {entry.fkTable}({entry.fkColumn})
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400 font-sans h-80">
            <AlertCircle className="h-8 w-8 text-slate-300 mb-2" />
            <h4 className="font-semibold text-slate-700 text-sm">No Dictionary Entries Found</h4>
            <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
              No columns match the current filter or search criteria. Try modifying your text query or resetting key filters.
            </p>
          </div>
        )}
      </div>

      {/* Summary Footer bar */}
      <div className="p-4 border-t border-slate-200 bg-slate-50 font-sans text-xs text-slate-500 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <span>Total Dictionary Entries: <strong>{dataDictionary.length}</strong></span>
          <span className="text-slate-300">|</span>
          <span>Showing: <strong>{filteredEntries.length}</strong></span>
        </div>
        <div className="flex items-center gap-4 text-[10px]">
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber-400 inline-block"/>PK: Primary Key</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-indigo-400 inline-block"/>FK: Foreign Key</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block"/>UQ: Unique</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-slate-400 inline-block"/>NN: Not Null</span>
        </div>
      </div>
    </div>
  );
}
