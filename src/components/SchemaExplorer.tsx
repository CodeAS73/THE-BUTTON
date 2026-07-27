/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { sqlSections, getFullMigrationScript } from '../data/schemaSql';
import { sqlSectionsMms, getFullMmsMigrationScript } from '../data/schemaSqlMms';
import { sqlSectionsBms, getFullBmsMigrationScript } from '../data/schemaSqlBms';
import { sqlSectionsPim, getFullPimMigrationScript } from '../data/schemaSqlPim';
import { sqlSectionsOms, getFullOmsMigrationScript } from '../data/schemaSqlOms';
import { sqlSectionsEtoe, getFullEtoeMigrationScript } from '../data/schemaSqlEtoe';
import { sqlSectionsMwfms, getFullMwfmsMigrationScript } from '../data/schemaSqlMwfms';
import { sqlSectionsRpfme, getFullRpfmeMigrationScript } from '../data/schemaSqlRpfme';
import { sqlSectionsLpms, getFullLpmsMigrationScript } from '../data/schemaSqlLpms';
import { sqlSectionsDrms, getFullDrmsMigrationScript } from '../data/schemaSqlDrms';
import { sqlSectionsIipms, getFullIipmsMigrationScript } from '../data/schemaSqlIipms';
import { sqlSectionsIvotas, getFullIvotasMigrationScript } from '../data/schemaSqlIvotas';
import { sqlSectionsCmoe, getFullCmoeMigrationScript } from '../data/schemaSqlCmoe';
import { sqlSectionsEnms, getFullEnmsMigrationScript } from '../data/schemaSqlEnms';
import { sqlSectionsAiSentinel, getFullAiSentinelMigrationScript } from '../data/schemaSqlAiSentinel';
import { Terminal, Copy, Check, Download, FileCode, CheckCircle, Code } from 'lucide-react';

const combinedSqlSections = [
  ...sqlSections,
  ...sqlSectionsMms,
  ...sqlSectionsBms,
  ...sqlSectionsPim,
  ...sqlSectionsOms,
  ...sqlSectionsEtoe.map((s, idx) => ({
    id: `etoe_${idx}`,
    title: s.title,
    description: `Escrow and Trust Orchestration Engine SQL migration schema: ${s.title}`,
    code: s.sql
  })),
  ...sqlSectionsMwfms.map((s, idx) => ({
    id: `mwfms_${idx}`,
    title: s.title,
    description: `Multi-Wallet Financial Management System SQL migration schema: ${s.title}`,
    code: s.sql
  })),
  ...sqlSectionsRpfme.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    code: s.code
  })),
  ...sqlSectionsLpms.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    code: s.code
  })),
  ...sqlSectionsDrms.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    code: s.code
  })),
  ...sqlSectionsIipms.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    code: s.code
  })),
  ...sqlSectionsIvotas.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    code: s.code
  })),
  ...sqlSectionsCmoe.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    code: s.code
  })),
  ...sqlSectionsEnms.map((s, idx) => ({
    id: `enms_${idx}`,
    title: s.title,
    description: s.description,
    code: s.query
  })),
  ...sqlSectionsAiSentinel.map((s, idx) => ({
    id: `ais_${idx}`,
    title: s.title,
    description: s.description,
    code: s.query
  }))
];
const combinedGetFullMigrationScript = () => {
  return getFullMigrationScript() + '\n\n' + getFullMmsMigrationScript() + '\n\n' + getFullBmsMigrationScript() + '\n\n' + getFullPimMigrationScript() + '\n\n' + getFullOmsMigrationScript() + '\n\n' + getFullEtoeMigrationScript() + '\n\n' + getFullMwfmsMigrationScript() + '\n\n' + getFullRpfmeMigrationScript() + '\n\n' + getFullLpmsMigrationScript() + '\n\n' + getFullDrmsMigrationScript() + '\n\n' + getFullIipmsMigrationScript() + '\n\n' + getFullIvotasMigrationScript() + '\n\n' + getFullCmoeMigrationScript() + '\n\n' + getFullEnmsMigrationScript() + '\n\n' + getFullAiSentinelMigrationScript();
};

export default function SchemaExplorer() {
  const [activeSectionId, setActiveSectionId] = useState<string>('core_tables');
  const [copiedSection, setCopiedSection] = useState<boolean>(false);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);

  const activeSection = combinedSqlSections.find(s => s.id === activeSectionId) || combinedSqlSections[0];

  const handleCopySection = () => {
    navigator.clipboard.writeText(activeSection.code);
    setCopiedSection(true);
    setTimeout(() => setCopiedSection(false), 2000);
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(combinedGetFullMigrationScript());
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const downloadSql = () => {
    const fullScript = combinedGetFullMigrationScript();
    const dataStr = "data:text/sql;charset=utf-8," + encodeURIComponent(fullScript);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "safe_buy_identity_module_complete.sql");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Basic client-side SQL syntax tokenizer/highlighter for visualization aesthetics
  const highlightSql = (code: string) => {
    return code.split('\n').map((line, i) => {
      // Handle comments
      if (line.trim().startsWith('--')) {
        return (
          <div key={i} className="text-slate-400 font-mono italic select-text">
            {line}
          </div>
        );
      }

      // Basic styling matching SQL keywords
      // Keywords list
      const keywords = /\b(CREATE TABLE|IF NOT EXISTS|UUID|PRIMARY KEY|DEFAULT|UNIQUE|NOT NULL|CONSTRAINT|CHECK|IN|FOREIGN KEY|REFERENCES|ON DELETE|CASCADE|RESTRICT|SET NULL|TIMESTAMPTZ|VARCHAR|INT|BOOLEAN|DATE|TEXT|JSONB|CURRENT_TIMESTAMP|INTERVAL|INDEX|ON|WHERE|BEFORE|UPDATE|AFTER|INSERT|OR|DELETE|RETURNS|TRIGGER|FUNCTION|PROCEDURE|DECLARE|BEGIN|END|IF|EXISTS|SELECT|INTO|FROM|ON CONFLICT|DO|UPDATE|SET|RETURNING|PERFORM|LANGUAGE|SECURITY|DEFINER|RAISE|EXCEPTION|POLICY|FOR|USING|WITH|ALTER|ENABLE|ROW|LEVEL|SECURITY|VIEW|AS|JOIN|LEFT|ON|MIN|MAX|COUNT|GROUP BY|HAVING|INTERVAL)\b/g;

      const segments: React.ReactNode[] = [];
      let lastIndex = 0;
      let match;

      // Restructure line with highlighting
      const regex = new RegExp(keywords);
      const parts = line.split(regex);
      
      return (
        <div key={i} className="text-slate-200 font-mono select-text whitespace-pre leading-relaxed">
          {line.split(' ').map((word, idx) => {
            const isKeyword = [
              'CREATE', 'TABLE', 'IF', 'NOT', 'EXISTS', 'UUID', 'PRIMARY', 'KEY', 'DEFAULT', 'UNIQUE', 'NULL', 'CONSTRAINT',
              'CHECK', 'IN', 'FOREIGN', 'REFERENCES', 'ON', 'DELETE', 'CASCADE', 'RESTRICT', 'SET', 'TIMESTAMPTZ', 'VARCHAR',
              'INT', 'BOOLEAN', 'DATE', 'TEXT', 'JSONB', 'CURRENT_TIMESTAMP', 'INTERVAL', 'INDEX', 'WHERE', 'BEFORE',
              'UPDATE', 'AFTER', 'INSERT', 'OR', 'RETURNS', 'TRIGGER', 'FUNCTION', 'PROCEDURE', 'DECLARE', 'BEGIN', 'END',
              'EXISTS', 'SELECT', 'INTO', 'FROM', 'CONFLICT', 'DO', 'RETURNING', 'PERFORM', 'LANGUAGE', 'SECURITY', 'DEFINER',
              'RAISE', 'EXCEPTION', 'POLICY', 'USING', 'WITH', 'ALTER', 'ENABLE', 'ROW', 'LEVEL', 'VIEW', 'AS', 'JOIN', 'LEFT',
              'MIN', 'MAX', 'COUNT', 'GROUP', 'BY', 'HAVING'
            ].includes(word.toUpperCase().replace(/[,();]/g, ''));

            const isComment = word.startsWith('--');
            
            if (isKeyword) {
              return <span key={idx} className="text-pink-400 font-bold">{word} </span>;
            } else if (word.startsWith("'") || word.endsWith("'")) {
              return <span key={idx} className="text-amber-300">{word} </span>;
            } else if (word.match(/^\d+$/) || word.includes('INTERVAL')) {
              return <span key={idx} className="text-indigo-300">{word} </span>;
            } else if (word.toUpperCase() === 'users' || word.toUpperCase() === 'audit_logs' || word.toUpperCase() === 'user_profiles') {
              return <span key={idx} className="text-teal-300 font-semibold">{word} </span>;
            } else {
              return <span key={idx}>{word} </span>;
            }
          })}
        </div>
      );
    });
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl" id="schema_explorer_container">
      {/* Sidebar selection rail */}
      <div className="w-full lg:w-72 bg-slate-950/80 border-b lg:border-b-0 lg:border-r border-slate-800/80 p-5 overflow-y-auto shrink-0 flex flex-col justify-between">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Terminal className="h-5 w-5 text-pink-500 shrink-0" />
            <div>
              <h3 className="font-bold text-sm text-slate-100 font-sans tracking-tight">PostgreSQL Schema</h3>
              <span className="text-[10px] text-slate-400 font-sans uppercase">Migration Scripts v1.0</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            {combinedSqlSections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSectionId(section.id)}
                className={`w-full text-left py-2 px-2.5 rounded-lg text-xs font-mono transition-all flex items-center justify-between border cursor-pointer ${
                  activeSectionId === section.id
                    ? 'bg-slate-800/80 border-slate-700 text-pink-400 shadow-inner font-bold'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`h-1.5 w-1.5 rounded-full ${activeSectionId === section.id ? 'bg-pink-500' : 'bg-slate-600'}`} />
                  <span className="truncate">{section.title}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Action button section */}
        <div className="mt-8 flex flex-col gap-2 border-t border-slate-800 pt-4 font-sans">
          <button
            onClick={handleCopyAll}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-slate-200 border border-slate-700 hover:border-slate-600 rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedAll ? 'Entire Script Copied!' : 'Copy Complete Schema'}</span>
          </button>

          <button
            onClick={downloadSql}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-pink-600 hover:bg-pink-500 active:bg-pink-700 text-white rounded-lg text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download .SQL File</span>
          </button>
        </div>
      </div>

      {/* Code viewport */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
        {/* Top bar of view-port */}
        <div className="px-5 py-3 border-b border-slate-900 bg-slate-950 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 font-sans">
            <FileCode className="h-4.5 w-4.5 text-slate-400" />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-300 font-mono uppercase">{activeSection.title}</span>
              <span className="text-[10px] text-slate-500">{activeSection.description}</span>
            </div>
          </div>

          <button
            onClick={handleCopySection}
            className="flex items-center gap-1.5 py-1 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 text-xs transition-colors cursor-pointer"
          >
            {copiedSection ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold font-sans">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="font-sans">Copy Section</span>
              </>
            )}
          </button>
        </div>

        {/* Code Block Container */}
        <div className="flex-1 overflow-auto p-6 font-mono text-xs bg-slate-950/40 select-text">
          <div className="flex flex-col font-mono select-text max-w-full">
            {highlightSql(activeSection.code)}
          </div>
        </div>
      </div>
    </div>
  );
}
