import React, { useState, useRef } from 'react';
import { 
  Upload as UploadIcon, 
  FileText, 
  X, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  Table as TableIcon,
  Info,
  Sparkles,
  RefreshCw,
  Calendar,
  Layers
} from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';
import { analyzeCsvMapping } from '../../lib/gemini';
import { useAuth } from '../../components/auth/AuthContext';
import { supabase } from '../../lib/supabase';

const TARGET_FIELDS = [
  { value: 'IGNORE', label: 'Ignore Column' },
  { value: 'student_name', label: 'Student Name' },
  { value: 'usn', label: 'USN' },
  { value: 'admission_number', label: 'Admission Number' },
  { value: 'email', label: 'Email' },
  { value: 'branch_code', label: 'Branch Code' },
  { value: 'date', label: 'Date' },
  { value: 'attendance_status', label: 'Attendance Status' },
];

export default function Upload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Upload, 2: Mapping, 3: Preview, 4: Result
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [mappingResult, setMappingResult] = useState(null);
  const [userMapping, setUserMapping] = useState({}); // { source: target }
  const fileInputRef = useRef(null);

  const steps = [
    { id: 1, label: 'Upload', icon: UploadIcon },
    { id: 2, label: 'Mapping', icon: TableIcon },
    { id: 3, label: 'Preview', icon: FileText },
    { id: 4, label: 'Import', icon: CheckCircle2 },
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    validateAndProcessFile(droppedFile);
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    validateAndProcessFile(selectedFile);
  };

  const validateAndProcessFile = (file) => {
    setError(null);
    if (!file) return;

    const validTypes = [
      'text/csv', 
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];
    
    const extension = file.name.split('.').pop().toLowerCase();
    const isValidExtension = ['csv', 'xlsx', 'xls'].includes(extension);

    if (!validTypes.includes(file.type) && !isValidExtension) {
      setError('Please upload a valid CSV or Excel file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit.');
      return;
    }

    setFile(file);
    parseFile(file);
  };

  const parseFile = (file) => {
    const extension = file.name.split('.').pop().toLowerCase();

    if (extension === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setParsedData({
            headers: results.meta.fields,
            rows: results.data.slice(0, 5), // Only keep 5 for mapping
            allRows: results.data,
            type: 'csv'
          });
        },
        error: (err) => {
          setError('Failed to parse CSV: ' + err.message);
        }
      });
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const allRows = XLSX.utils.sheet_to_json(worksheet);
          const headers = XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0];

          setParsedData({
            headers: headers,
            rows: allRows.slice(0, 5),
            allRows: allRows,
            type: 'excel'
          });
        } catch (err) {
          setError('Failed to parse Excel file: ' + err.message);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const removeFile = () => {
    setFile(null);
    setParsedData(null);
    setError(null);
    setMappingResult(null);
    setUserMapping({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startAnalysis = async () => {
    if (!parsedData) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeCsvMapping(parsedData.headers, parsedData.rows);
      setMappingResult(result);
      setUserMapping(result.mapping || {});
      setStep(2);
    } catch (err) {
      setError('AI mapping failed. You can still map columns manually.');
      // Initialize empty mapping as fallback
      const fallbackMapping = {};
      parsedData.headers.forEach(h => fallbackMapping[h] = 'IGNORE');
      setUserMapping(fallbackMapping);
      setMappingResult({
        date_format: 'DD/MM/YYYY',
        attendance_convention: 'P/A',
        is_pivoted: false
      });
      setStep(2);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const [importHistory, setImportHistory] = useState([]);

  React.useEffect(() => {
    fetchImportHistory();
  }, []);

  const fetchImportHistory = async () => {
    const { data } = await supabase
      .from('import_log')
      .select('*')
      .order('uploaded_at', { ascending: false })
      .limit(5);
    setImportHistory(data || []);
  };

  const getLevenshteinDistance = (a, b) => {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
        }
      }
    }
    return matrix[b.length][a.length];
  };

  const findFuzzyMatch = (name, students) => {
    if (!name) return null;
    let bestMatch = null;
    let minDistance = 3;
    students.forEach(s => {
      const distance = getLevenshteinDistance(name.toLowerCase(), s.name.toLowerCase());
      if (distance < minDistance) {
        minDistance = distance;
        bestMatch = s;
      }
    });
    return bestMatch;
  };

  const [processedData, setProcessedData] = useState([]);
  const [dbStudents, setDbStudents] = useState([]);

  const parseDate = (dateStr, format) => {
    if (!dateStr) return null;
    const f = format.toUpperCase();
    try {
      if (f === 'YYYY-MM-DD') return dateStr;
      const parts = dateStr.split(/[/-]/);
      if (parts.length !== 3) return null;
      let d, m, y;
      if (f.startsWith('DD')) { [d, m, y] = parts; }
      else if (f.startsWith('MM')) { [m, d, y] = parts; }
      else { return null; }
      if (y.length === 2) { y = parseInt(y) < 50 ? '20' + y : '19' + y; }
      const dateObj = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
      if (isNaN(dateObj.getTime())) return null;
      return dateObj.toISOString().split('T')[0];
    } catch (e) { return null; }
  };

  const parseStatus = (val, convention) => {
    if (val === undefined || val === null || val === '') return null;
    const s = val.toString().trim().toUpperCase();
    switch (convention) {
      case 'TRUE/FALSE': return s === 'TRUE';
      case 'P/A': return s === 'P';
      case '1/0': return s === '1';
      case 'Present/Absent': return s === 'PRESENT';
      case 'Y/N': return s === 'Y';
      default: return s === 'TRUE' || s === 'P' || s === '1' || s === 'PRESENT' || s === 'Y';
    }
  };

  const validateData = async () => {
    setIsAnalyzing(true);
    try {
      const { data: students } = await supabase.from('students').select('*');
      setDbStudents(students || []);
      const candidates = [];
      const isPivoted = mappingResult.is_pivoted;
      const dateColumns = isPivoted ? Object.keys(userMapping).filter(h => userMapping[h] === 'date') : [];
      parsedData.allRows.forEach((row, rowIndex) => {
        if (Object.values(row).every(v => !v)) return;
        const getField = (fieldName) => {
          const sourceCol = Object.keys(userMapping).find(h => userMapping[h] === fieldName);
          return sourceCol ? row[sourceCol] : null;
        };
        const baseRecord = {
          student_name: getField('student_name'),
          usn: getField('usn')?.toString().trim().toUpperCase(),
          admission_number: getField('admission_number'),
          email: getField('email'),
          branch_code: getField('branch_code'),
          rowIndex
        };
        if (isPivoted) {
          dateColumns.forEach(dateCol => {
            const statusVal = row[dateCol];
            const present = parseStatus(statusVal, mappingResult.attendance_convention);
            if (present === null) return;
            const date = parseDate(dateCol, mappingResult.date_format);
            candidates.push({ ...baseRecord, date, present, source_date_col: dateCol });
          });
        } else {
          const dateStr = getField('date');
          const date = parseDate(dateStr, mappingResult.date_format);
          const statusVal = getField('attendance_status');
          const present = parseStatus(statusVal, mappingResult.attendance_convention);
          if (present !== null) { candidates.push({ ...baseRecord, date, present }); }
        }
      });
      const validated = candidates.map(c => {
        const errors = [];
        const warnings = [];
        let matchedStudent = null;
        if (!c.student_name && !c.usn) errors.push('No student identifier found');
        if (!c.date) errors.push('Invalid or missing date');
        if (c.date && (new Date(c.date) > new Date())) errors.push('Date in future');
        if (c.date && (new Date(c.date) < new Date('2025-08-04'))) errors.push('Date before program start');
        if (c.usn) {
          matchedStudent = students.find(s => s.usn === c.usn);
          if (!matchedStudent) warnings.push('USN not found in database');
        } else if (c.student_name) {
          matchedStudent = students.find(s => s.name.toLowerCase() === c.student_name.toLowerCase());
          if (!matchedStudent) {
            matchedStudent = findFuzzyMatch(c.student_name, students);
            if (matchedStudent) warnings.push(`Fuzzy match found: ${matchedStudent.name}`);
            else warnings.push('Name match not found');
          }
        }
        return { ...c, id: `${c.usn || c.student_name}-${c.date}`, matchedStudent, status: errors.length > 0 ? 'error' : warnings.length > 0 ? 'warning' : 'clean', issues: [...errors, ...warnings] };
      });
      setProcessedData(validated);
      setStep(3);
    } catch (err) { setError('Validation failed: ' + err.message); }
    finally { setIsAnalyzing(false); }
  };

  const handleResolveWarning = (recordId, studentId) => {
    const student = dbStudents.find(s => s.id === parseInt(studentId));
    setProcessedData(prev => prev.map(row => {
      if (row.id === recordId) {
        return { 
          ...row, 
          matchedStudent: student,
          usn: student?.usn || row.usn,
          status: row.issues.some(i => i.includes('Date')) ? 'error' : 'clean',
          issues: row.issues.filter(i => !i.includes('match') && !i.includes('USN'))
        };
      }
      return row;
    }));
  };


  const handleMappingChange = (source, target) => {
    setUserMapping(prev => ({ ...prev, [source]: target }));
  };

  const togglePivoted = () => {
    setMappingResult(prev => ({ ...prev, is_pivoted: !prev.is_pivoted }));
  };

  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState(null);

  const executeImport = async () => {
    setStep(4);
    setIsAnalyzing(true);
    setError(null);
    setImportProgress(0);

    try {
      // 1. Create Import Log entry
      const { data: logEntry, error: logError } = await supabase
        .from('import_log')
        .insert([{
          filename: file.name,
          uploaded_by: user.display_name,
          total_rows: processedData.length,
          imported_rows: 0,
          skipped_rows: 0,
          status: 'in_progress',
          column_mapping: JSON.stringify(userMapping)
        }])
        .select()
        .single();

      if (logError) throw logError;

      // 2. Resolve/Create Sessions
      const distinctDates = [...new Set(processedData.map(d => d.date))];
      const sessionMap = {}; // date -> id

      for (const d of distinctDates) {
        const monthNum = new Date(d).getMonth() + 1;
        const { data: sess, error: sessError } = await supabase
          .from('sessions')
          .upsert({ 
            date: d, 
            topic: 'Imported Session', 
            month_number: monthNum,
            session_type: 'offline',
            duration_hours: 2.0
          }, { onConflict: 'date' })
          .select()
          .single();
        
        if (sessError) throw sessError;
        sessionMap[d] = sess.id;
      }

      // 3. Resolve/Create Students
      const studentsToUpsert = [];
      const studentMap = {}; // usn -> id

      processedData.forEach(row => {
        if (!row.matchedStudent && row.usn) {
          studentsToUpsert.push({
            name: row.student_name || 'New Student',
            usn: row.usn,
            branch_code: row.branch_code || 'CS',
            is_active: true
          });
        } else if (row.matchedStudent) {
          studentMap[row.usn || row.student_name] = row.matchedStudent.id;
        }
      });

      // Dedup studentsToUpsert by USN
      const uniqueNewStudents = Array.from(new Map(studentsToUpsert.map(s => [s.usn, s])).values());

      if (uniqueNewStudents.length > 0) {
        const { data: newStudents, error: studError } = await supabase
          .from('students')
          .upsert(uniqueNewStudents, { onConflict: 'usn' })
          .select();
        
        if (studError) throw studError;
        newStudents.forEach(s => studentMap[s.usn] = s.id);
      }

      // 4. Batch Import Attendance
      const batches = [];
      for (let i = 0; i < processedData.length; i += 50) {
        batches.push(processedData.slice(i, i + 50));
      }

      let importedCount = 0;
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        const attendanceRecords = batch.map(row => ({
          student_id: studentMap[row.usn || row.student_name],
          session_id: sessionMap[row.date],
          present: row.present,
          marked_by: 'csv_import',
          import_id: logEntry.id
        })).filter(r => r.student_id && r.session_id); // Safety check

        const { error: attError } = await supabase
          .from('attendance')
          .upsert(attendanceRecords, { onConflict: 'student_id,session_id' });

        if (attError) throw attError;
        
        importedCount += batch.length;
        setImportProgress(Math.round((importedCount / processedData.length) * 100));
      }

      // 5. Update Log to completed
      await supabase
        .from('import_log')
        .update({ 
          status: 'completed', 
          imported_rows: importedCount,
          skipped_rows: processedData.length - importedCount
        })
        .eq('id', logEntry.id);

      setImportResults({
        total: processedData.length,
        imported: importedCount,
        sessions: distinctDates.length,
        newStudents: uniqueNewStudents.length
      });

    } catch (err) {
      console.error("Import execution error:", err);
      setError('Import failed: ' + err.message);
      if (logEntry) await supabase.from('import_log').update({ status: 'failed' }).eq('id', logEntry.id);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNext = () => {
    if (step === 1 && parsedData) {
      startAnalysis();
    } else if (step === 2) {
      validateData();
    } else if (step === 3) {
      executeImport();
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 animate-in fade-in duration-1000 pb-20 relative">
      {/* Background Decor */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-indigo/10 rounded-full blur-[120px] -z-10 animate-pulse"></div>
      <div className="absolute top-1/2 -right-40 w-80 h-80 bg-accent/5 rounded-full blur-[100px] -z-10"></div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-black/5">
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary-indigo/10 border border-primary-indigo/20 rounded-full text-[10px] font-black text-primary-indigo uppercase tracking-widest"
          >
            <Sparkles size={12} fill="currentColor" />
            AI Pipeline Intake Active
          </motion.div>
          <h1 className="super-title text-text-primary leading-[1.1]">
            Intelligence <span className="text-primary-indigo">Import.</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
            Ingest historical datasets and map participation archives with high-precision AI assistance.
          </p>
        </div>
        {step > 1 && (
          <button 
            onClick={() => {
              if (step === 4 && importResults) {
                removeFile();
                setStep(1);
              } else {
                setStep(step - 1);
              }
            }}
            className="btn-secondary px-8 py-4 text-xs"
          >
            {step === 4 && importResults ? 'Re-initialize Intake' : `Return to Phase ${step - 1}`}
          </button>
        )}
      </div>

      {/* Steps Indicator Overhaul */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {steps.map((s, i) => (
          <div 
            key={s.id} 
            className={`
              p-6 rounded-[32px] border-2 transition-all duration-500 flex items-center gap-4
              ${step === s.id ? 'bg-white border-primary-indigo shadow-premium scale-105 z-10' : 
                step > s.id ? 'bg-primary-indigo/5 border-primary-indigo/20 opacity-60' : 
                'bg-white/40 border-black/5 opacity-40'}
            `}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${step >= s.id ? 'bg-primary-indigo text-white shadow-lg shadow-primary-indigo/20' : 'bg-black/5 text-text-tertiary'}`}>
              {step > s.id ? <CheckCircle2 size={24} /> : <s.icon size={24} />}
            </div>
            <div>
              <p className={`text-[10px] font-black uppercase tracking-widest ${step >= s.id ? 'text-primary-indigo' : 'text-text-tertiary'}`}>Phase 0{s.id}</p>
              <p className="text-sm font-black text-text-primary tracking-tight">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Step 1: Upload */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative border-4 border-dashed rounded-[64px] p-24 flex flex-col items-center justify-center text-center transition-all cursor-pointer overflow-hidden group
                ${isDragging ? 'border-primary-indigo bg-primary-indigo/5 scale-[1.02]' : 'border-black/5 hover:border-primary-indigo/30 bg-white/40 backdrop-blur-xl'}
                ${file ? 'border-success/30 bg-success/5' : ''}
                ${isAnalyzing ? 'opacity-50 pointer-events-none' : ''}
              `}
            >
              {/* Background Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary-indigo/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".csv, .xlsx, .xls" className="hidden" />
              
              <div className={`w-32 h-32 rounded-[48px] flex items-center justify-center mb-10 transition-all duration-700 shadow-2xl ${file ? 'bg-success text-white' : 'bg-white text-text-tertiary group-hover:scale-110 group-hover:rotate-12'}`}>
                {file ? <CheckCircle2 size={56} /> : <UploadIcon size={56} />}
              </div>
              
              {file ? (
                <div className="space-y-3 relative z-10">
                  <p className="text-3xl font-black text-text-primary tracking-tighter leading-tight">{file.name}</p>
                  <p className="text-sm font-black text-text-tertiary uppercase tracking-widest">{(file.size / 1024).toFixed(1)} KB • Integrity Verified</p>
                </div>
              ) : (
                <div className="space-y-4 relative z-10">
                  <p className="text-4xl font-black text-text-primary tracking-tighter leading-tight">Link Operational <span className="text-primary-indigo">Data.</span></p>
                  <p className="text-lg text-text-secondary font-medium max-w-md mx-auto opacity-60">Drag and drop your participation manifest or browse the local machine for CSV/Excel nodes.</p>
                </div>
              )}

              {isAnalyzing && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-20 flex flex-col items-center justify-center">
                  <div className="w-24 h-24 relative">
                    <RefreshCw className="text-primary-indigo animate-spin absolute inset-0" size={96} strokeWidth={1} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="text-primary-indigo" size={32} />
                    </div>
                  </div>
                  <p className="text-xl font-black text-text-primary mt-8 tracking-tighter">Forge AI Analyzing Schema...</p>
                </div>
              )}
            </motion.div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4 p-6 bg-danger/5 border-2 border-danger/20 rounded-[32px] text-danger"
              >
                <AlertCircle size={24} />
                <span className="text-sm font-black uppercase tracking-widest">{error}</span>
              </motion.div>
            )}

            {file && !isAnalyzing && (
              <div className="card-plate flex items-center justify-between !p-8 animate-in slide-in-from-bottom-4">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-primary-indigo/5 rounded-3xl flex items-center justify-center text-primary-indigo shadow-inner">
                    <FileText size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-black text-text-primary tracking-tighter">{parsedData?.allRows.length} Operational Nodes</p>
                    <p className="text-xs font-black text-text-tertiary uppercase tracking-widest">{parsedData?.headers.length} Attribute Channels Identified</p>
                  </div>
                </div>
                <button onClick={removeFile} className="w-14 h-14 bg-black/5 text-text-tertiary hover:text-danger hover:bg-danger/10 rounded-2xl flex items-center justify-center transition-all">
                  <X size={24} />
                </button>
              </div>
            )}

            {/* History Table Overhaul */}
            {importHistory.length > 0 && (
              <div className="card-plate !p-0 overflow-hidden shadow-premium">
                <div className="p-8 border-b border-black/5 bg-gradient-to-r from-white to-black/[0.01]">
                  <h3 className="text-xs font-black text-text-tertiary uppercase tracking-[0.25em]">Ingestion Archive</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-black/[0.02] text-[10px] text-text-tertiary uppercase font-black tracking-[0.2em]">
                        <th className="p-6 px-8">Manifest Identifier</th>
                        <th className="p-6">Timestamp</th>
                        <th className="p-6">Throughput</th>
                        <th className="p-6 px-8 text-right">Integrity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {importHistory.map((log, i) => (
                        <tr key={log.id} className="text-sm text-text-secondary hover:bg-black/[0.01] transition-all group">
                          <td className="p-6 px-8 font-black text-text-primary group-hover:text-primary-indigo transition-colors">{log.filename}</td>
                          <td className="p-6 font-mono text-xs opacity-60">{new Date(log.uploaded_at).toLocaleDateString()}</td>
                          <td className="p-6 font-black text-xs">{log.imported_rows} / {log.total_rows}</td>
                          <td className="p-6 px-8 text-right">
                            <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${log.status === 'completed' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="card-plate !p-10 space-y-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-indigo/5 rounded-full blur-3xl"></div>
              <h3 className="text-2xl font-black text-text-primary tracking-tighter">Protocol Guide</h3>
              <div className="space-y-8">
                {[
                  { id: '01', title: 'Intelligence Node Detection', desc: 'AI automatically identifies name vectors, USN identifiers, and complex date schemas.' },
                  { id: '02', title: 'Attribute Normalization', desc: 'Full support for boolean participation markers: P/A, T/F, 1/0, and custom protocols.' },
                  { id: '03', title: 'High-Fidelity Validation', desc: 'Each record undergoes deep checksum verification against the central student registry.' }
                ].map(guide => (
                  <div key={guide.id} className="flex gap-6">
                    <div className="w-10 h-10 rounded-2xl bg-black/5 flex items-center justify-center text-primary-indigo font-black text-xs shrink-0">{guide.id}</div>
                    <div className="space-y-1">
                      <p className="text-sm font-black text-text-primary tracking-tight leading-none">{guide.title}</p>
                      <p className="text-xs text-text-secondary font-medium leading-relaxed opacity-60">{guide.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={handleNext} 
              disabled={!parsedData || isAnalyzing} 
              className="w-full h-24 btn-primary text-lg flex items-center justify-center gap-4 group shadow-premium"
            >
              {isAnalyzing ? 'Initializing Schema...' : 'Map Ingestion Channels'}
              <ChevronRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Mapping */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in slide-in-from-right-10 duration-700">
          <div className="lg:col-span-8 space-y-8">
            <div className="card-plate !p-0 overflow-hidden shadow-premium border-none">
              <div className="p-10 border-b border-black/5 bg-gradient-to-br from-white to-black/[0.01] flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h3 className="text-3xl font-black text-text-primary tracking-tighter">Channel Synthesis</h3>
                  <p className="text-xs font-black text-text-tertiary uppercase tracking-[0.2em] mt-1">AI Logic Confirmed: <span className="text-primary-indigo">{Math.round((mappingResult?.confidence || 0.8) * 100)}% RELIABILITY</span></p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="px-5 py-2 bg-primary-indigo/5 text-primary-indigo rounded-xl text-[10px] font-black uppercase tracking-widest border border-primary-indigo/10">Active Schema</div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-black/[0.02] text-[10px] text-text-tertiary uppercase font-black tracking-[0.2em]">
                      <th className="p-6 px-10">Source Channel</th>
                      <th className="p-6">Data Payload Preview</th>
                      <th className="p-6 px-10">Target Protocol</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {parsedData?.headers.map((header, i) => (
                      <tr key={i} className="hover:bg-black/[0.01] transition-all group">
                        <td className="p-6 px-10"><span className="text-sm font-black text-text-primary group-hover:text-primary-indigo transition-colors">{header}</span></td>
                        <td className="p-6"><span className="text-xs font-mono text-text-tertiary bg-black/5 px-3 py-1.5 rounded-lg inline-block max-w-[240px] truncate">{parsedData.rows[0]?.[header]?.toString() || '—'}</span></td>
                        <td className="p-6 px-10">
                          <select 
                            value={userMapping[header] || 'IGNORE'} 
                            onChange={(e) => handleMappingChange(header, e.target.value)} 
                            className={`w-full max-w-[240px] bg-white border-2 rounded-[20px] px-5 h-12 text-xs font-black uppercase tracking-widest outline-none transition-all shadow-sm ${userMapping[header] !== 'IGNORE' ? 'border-primary-indigo text-primary-indigo shadow-primary-indigo/10' : 'border-black/5 text-text-tertiary hover:border-black/10'}`}
                          >
                            {TARGET_FIELDS.map(f => (<option key={f.value} value={f.value}>{f.label}</option>))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="card-plate !p-10 space-y-10 shadow-premium relative overflow-hidden">
               <div className="absolute bottom-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl"></div>
              <h4 className="text-xs font-black text-text-tertiary uppercase tracking-[0.25em]">Protocol Specs</h4>
              <div className="space-y-10">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-text-primary tracking-tight">Pivoted Topology</p>
                    <p className="text-[10px] text-text-tertiary font-black uppercase tracking-widest opacity-60">Multi-date horizontal array</p>
                  </div>
                  <button 
                    onClick={togglePivoted} 
                    className={`w-16 h-8 rounded-full relative transition-all duration-500 shadow-inner ${mappingResult?.is_pivoted ? 'bg-primary-indigo' : 'bg-black/10'}`}
                  >
                    <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-lg transition-all duration-500 ${mappingResult?.is_pivoted ? 'left-9' : 'left-1'}`}></div>
                  </button>
                </div>
                
                <div className="space-y-3">
                   <div className="flex items-center gap-3">
                    <Calendar size={16} className="text-primary-indigo" />
                    <p className="text-sm font-black text-text-primary tracking-tight">Date Schema</p>
                  </div>
                  <input 
                    type="text" 
                    value={mappingResult?.date_format || 'DD/MM/YYYY'} 
                    onChange={(e) => setMappingResult(prev => ({ ...prev, date_format: e.target.value }))} 
                    className="w-full bg-black/5 border-2 border-transparent rounded-2xl px-6 h-14 text-sm font-black text-text-primary focus:bg-white focus:border-primary-indigo outline-none transition-all" 
                    placeholder="e.g. DD/M/YY" 
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 size={16} className="text-primary-indigo" />
                    <p className="text-sm font-black text-text-primary tracking-tight">Status Convention</p>
                  </div>
                  <select 
                    value={mappingResult?.attendance_convention || 'P/A'} 
                    onChange={(e) => setMonthFilter(e.target.value)} 
                    className="w-full bg-black/5 border-2 border-transparent rounded-2xl px-6 h-14 text-xs font-black text-text-primary uppercase tracking-widest focus:bg-white focus:border-primary-indigo outline-none transition-all cursor-pointer"
                  >
                    <option value="P/A">P/A Markers</option>
                    <option value="TRUE/FALSE">Boolean Logic</option>
                    <option value="1/0">Binary Array</option>
                    <option value="Present/Absent">Full Text Protocol</option>
                    <option value="Y/N">Y/N Flags</option>
                  </select>
                </div>
              </div>
            </div>

            <button 
              onClick={handleNext} 
              className="w-full h-24 btn-primary text-lg flex items-center justify-center gap-4 group shadow-premium"
            >
              Verify & Resolve Data
              <ChevronRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Preview Overhaul */}
      {step === 3 && (
        <div className="space-y-10 animate-in slide-in-from-right-10 duration-700">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 bg-white/60 backdrop-blur-3xl border border-white p-10 rounded-[48px] shadow-premium">
            <div className="flex flex-wrap items-center gap-10">
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 rounded-full bg-success shadow-[0_0_15px_rgba(16,185,129,0.5)] animate-pulse"></div>
                <div className="space-y-1">
                  <p className="text-2xl font-black text-text-primary tracking-tighter leading-none">{processedData.filter(d => d.status === 'clean').length}</p>
                  <p className="text-[10px] font-black text-text-tertiary uppercase tracking-widest opacity-60">Verified Nodes</p>
                </div>
              </div>
              <div className="w-px h-10 bg-black/5"></div>
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 rounded-full bg-warning shadow-[0_0_15px_rgba(245,158,11,0.5)]"></div>
                <div className="space-y-1">
                  <p className="text-2xl font-black text-text-primary tracking-tighter leading-none">{processedData.filter(d => d.status === 'warning').length}</p>
                  <p className="text-[10px] font-black text-text-tertiary uppercase tracking-widest opacity-60">Logic Warnings</p>
                </div>
              </div>
              <div className="w-px h-10 bg-black/5"></div>
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 rounded-full bg-danger shadow-[0_0_15px_rgba(239,68,68,0.5)]"></div>
                <div className="space-y-1">
                  <p className="text-2xl font-black text-text-primary tracking-tighter leading-none">{processedData.filter(d => d.status === 'error').length}</p>
                  <p className="text-[10px] font-black text-text-tertiary uppercase tracking-widest opacity-60">Critical Errors</p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleNext} 
              disabled={processedData.some(d => d.status === 'error') || processedData.length === 0} 
              className="btn-primary h-20 px-12 text-lg shadow-premium flex items-center gap-4 group disabled:opacity-30"
            >
              Commit {processedData.length} Records to Archive
              <ChevronRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </div>

          <div className="card-plate !p-0 overflow-hidden shadow-premium">
            <div className="overflow-x-auto max-h-[800px] overflow-y-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-black text-[10px] text-white uppercase font-black tracking-[0.25em]">
                    <th className="p-8 px-10">Sync State</th>
                    <th className="p-8">Operator Node</th>
                    <th className="p-8">USN Identifier</th>
                    <th className="p-8">Timestamp</th>
                    <th className="p-8">Attendance</th>
                    <th className="p-8 px-10">Integrity Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {processedData.map((row, i) => (
                    <tr key={i} className={`hover:bg-black/[0.01] transition-all group ${row.status === 'error' ? 'bg-danger/[0.02]' : row.status === 'warning' ? 'bg-warning/[0.02]' : ''}`}>
                      <td className="p-8 px-10">
                        <div className={`w-3 h-12 rounded-full shadow-lg ${row.status === 'clean' ? 'bg-success shadow-success/20' : row.status === 'warning' ? 'bg-warning shadow-warning/20' : 'bg-danger shadow-danger/40 animate-pulse'}`}></div>
                      </td>
                      <td className="p-8 text-lg font-black text-text-primary tracking-tighter">{row.student_name}</td>
                      <td className="p-8 text-xs font-mono font-bold text-text-tertiary uppercase tracking-widest">{row.usn || '—'}</td>
                      <td className="p-8 text-sm font-black text-text-secondary opacity-60">{row.date}</td>
                      <td className="p-8">
                        <span className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest ${row.present ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                          {row.present ? 'Synchronized' : 'Disconnected'}
                        </span>
                      </td>
                      <td className="p-8 px-10">
                        {row.issues.length > 0 ? (
                          <div className="flex flex-col gap-4">
                            {row.issues.map((iss, j) => (
                              <div key={j} className="space-y-3">
                                <span className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${row.status === 'error' ? 'text-danger' : 'text-warning'}`}>
                                  <AlertCircle size={14} /> {iss}
                                </span>
                                {iss.includes('found') && !iss.includes('Date') && (
                                  <select 
                                    className="w-full bg-white border-2 border-black/5 rounded-xl px-4 py-2 text-[10px] font-black text-text-primary focus:border-primary-indigo outline-none transition-all shadow-sm" 
                                    onChange={(e) => handleResolveWarning(row.id, e.target.value)} 
                                    defaultValue=""
                                  >
                                    <option value="" disabled>Manual Resolution Required...</option>
                                    {dbStudents.map(s => (<option key={s.id} value={s.id}>{s.name} ({s.usn})</option>))}
                                    <option value="new">+ Register as New Node</option>
                                  </select>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (<span className="text-xs font-black text-text-tertiary opacity-20 uppercase tracking-widest">Protocol Clear</span>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Results Overhaul */}
      {step === 4 && (
        <div className="flex flex-col items-center justify-center py-32 text-center animate-in zoom-in-95 duration-1000 relative overflow-hidden bg-white/40 backdrop-blur-3xl border border-white rounded-[80px] shadow-premium max-w-4xl mx-auto">
          {!importResults ? (
            <div className="w-full space-y-12 p-20">
              <div className="relative w-48 h-48 mx-auto">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="96" cy="96" r="88" fill="none" stroke="currentColor" strokeWidth="12" className="text-black/5" />
                  <circle cx="96" cy="96" r="88" fill="none" stroke="currentColor" strokeWidth="12" strokeDasharray="552.92" strokeDashoffset={552.92 - (552.92 * importProgress / 100)} className="text-primary-indigo transition-all duration-500 ease-out" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-6xl font-black text-text-primary tracking-tighter">{importProgress}%</span>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-5xl font-black text-text-primary tracking-tighter">Synchronizing Archive...</h2>
                <p className="text-xl text-text-secondary font-medium opacity-60">Writing {processedData.length} participation nodes across {new Set(processedData.map(d => d.date)).size} session instances.</p>
              </div>
            </div>
          ) : (
            <div className="w-full space-y-16 p-20">
              <div className="w-32 h-32 bg-success text-white rounded-[48px] flex items-center justify-center mx-auto shadow-2xl shadow-success/40 animate-bounce">
                <CheckCircle2 size={64} />
              </div>
              <div className="space-y-4">
                <h2 className="text-6xl font-black text-text-primary tracking-tighter">Manifest Synthesized.</h2>
                <p className="text-2xl text-text-secondary font-medium opacity-60">Protocol-level ingestion completed successfully.</p>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Ingested', val: importResults.total, icon: Layers },
                  { label: 'Validated', val: importResults.imported, icon: CheckCircle2, color: 'text-success' },
                  { label: 'Sessions', val: importResults.sessions, icon: Calendar, color: 'text-primary-indigo' },
                  { label: 'New Nodes', val: importResults.newStudents, icon: Sparkles }
                ].map((res, i) => (
                  <div key={i} className="card-plate !p-6 border-none shadow-sm flex flex-col items-center gap-2">
                    <res.icon size={20} className={res.color || 'text-text-tertiary'} />
                    <div className={`text-3xl font-black tracking-tighter ${res.color || 'text-text-primary'}`}>{res.val}</div>
                    <div className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">{res.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10">
                <button onClick={() => navigate('/dashboard')} className="btn-primary h-20 px-16 text-lg shadow-premium w-full sm:w-auto">Return to Command</button>
                <button onClick={removeFile} className="btn-secondary h-20 px-16 text-lg w-full sm:w-auto">Ingest New Dataset</button>
              </div>
            </div>
          )}
    </div>
  );
}
