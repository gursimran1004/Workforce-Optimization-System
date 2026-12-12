import React, { useState, useEffect, useContext, useMemo } from 'react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import Modal from '../components/Modal';
import {
  Award, Star, UserCheck, Layers, RefreshCw, Download, Printer,
  Search, Info, AlertTriangle, GraduationCap, Shuffle, Trophy, ClipboardList
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid
} from 'recharts';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const rangeFor = (preset, customStart, customEnd) => {
  const now = new Date();
  if (preset === 'week') {
    const d = new Date(now);
    const day = d.getDay();
    const monday = new Date(d.setDate(d.getDate() - day + (day === 0 ? -6 : 1)));
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
    return { start: fmt(monday), end: fmt(sunday), label: 'This Week' };
  }
  if (preset === 'month') {
    return {
      start: fmt(new Date(now.getFullYear(), now.getMonth(), 1)),
      end: fmt(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
      label: `${MONTHS[now.getMonth()]} ${now.getFullYear()}`
    };
  }
  if (preset === 'lastMonth') {
    const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return { start: fmt(s), end: fmt(new Date(now.getFullYear(), now.getMonth(), 0)), label: `${MONTHS[s.getMonth()]} ${s.getFullYear()}` };
  }
  if (preset === 'year') {
    return { start: `${now.getFullYear()}-01-01`, end: `${now.getFullYear()}-12-31`, label: `Year ${now.getFullYear()}` };
  }
  return { start: customStart, end: customEnd, label: `${customStart} to ${customEnd}` };
};

const scoreTone = (s) => {
  if (s >= 9) return { text: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', bar: 'bg-emerald-500' };
  if (s >= 7.5) return { text: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', bar: 'bg-blue-500' };
  if (s >= 6) return { text: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', bar: 'bg-amber-500' };
  if (s >= 4) return { text: 'text-orange-700', bg: 'bg-orange-50 border-orange-200', bar: 'bg-orange-500' };
  return { text: 'text-rose-700', bg: 'bg-rose-50 border-rose-200', bar: 'bg-rose-500' };
};

const Stars = ({ count, size = 'w-4 h-4' }) => (
  <div className="flex space-x-0.5">
    {[1, 2, 3, 4, 5].map(i => (
      <Star key={i} className={`${size} ${i <= count ? 'text-amber-500 fill-amber-500' : 'text-stone-300'}`} />
    ))}
  </div>
);

const ScoreBar = ({ value }) => {
  const tone = scoreTone(value);
  return (
    <div className="flex items-center space-x-2 min-w-[110px]">
      <div className="flex-1 h-2 bg-stone-100 rounded-full overflow-hidden">
        <div className={`h-full ${tone.bar} rounded-full`} style={{ width: `${Math.min(100, value * 10)}%` }} />
      </div>
      <span className={`text-sm font-black ${tone.text} w-12 text-right`}>{value.toFixed(1)}</span>
    </div>
  );
};

const SummaryTile = ({ icon: Icon, label, value, sub, tone = 'text-amber-700' }) => (
  <div className="bg-white border border-stone-200/90 rounded-2xl p-4 shadow-xs">
    <div className="flex items-center space-x-2 text-stone-500 text-[11px] font-semibold uppercase tracking-wider">
      <Icon className={`w-3.5 h-3.5 ${tone}`} /><span>{label}</span>
    </div>
    <div className={`text-2xl font-black mt-1 ${tone}`}>{value}</div>
    {sub && <div className="text-[11px] text-stone-400 font-medium">{sub}</div>}
  </div>
);

const PerformanceScore = () => {
  const { user } = useContext(AuthContext);
  const isManager = user?.role === 'Admin' || user?.role === 'Manager';

  const today = fmt(new Date());
  const [preset, setPreset] = useState('month');
  const [customStart, setCustomStart] = useState(today);
  const [customEnd, setCustomEnd] = useState(today);
  const [attWeight, setAttWeight] = useState(60);
  const [department, setDepartment] = useState('');
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCriteria, setShowCriteria] = useState(false);
  const [detail, setDetail] = useState(null);

  const range = rangeFor(preset, customStart, customEnd);

  const fetchData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ startDate: range.start, endDate: range.end, attendanceWeight: attWeight });
      if (department) params.append('department', department);
      const res = await API.get(`/performance/scorecard?${params.toString()}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load performance scores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchData, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, range.start, range.end, attWeight, department]);

  // Departments list stays stable even while filtered
  const [allDepartments, setAllDepartments] = useState([]);
  useEffect(() => {
    if (data && !department) setAllDepartments(data.departments.map(d => d.name));
  }, [data, department]);

  const rows = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.scorecards;
    return data.scorecards.filter(s =>
      s.employee.name.toLowerCase().includes(q) ||
      s.employee.employeeId.toLowerCase().includes(q) ||
      s.employee.designation.toLowerCase().includes(q)
    );
  }, [data, search]);

  const chartData = useMemo(() => (data?.scorecards || []).slice(0, 12).map(s => ({
    name: s.employee.name.split(' ')[0],
    Attendance: s.attendance.score,
    Skill: s.skill.score,
    Overall: s.overall
  })), [data]);

  // ----- Reports -----
  const downloadCSV = () => {
    if (!data) return;
    const header = ['Rank', 'Employee ID', 'Name', 'Department', 'Designation', 'Days Counted', 'Present', 'Late', 'Half-Day', 'Absent', 'On Leave',
      'Attendance Score (/10)', 'No. of Skills', 'Skill Categories', 'Skill Score (/10)', 'Overall Score (/10)', 'Rating', 'Stars', 'Remarks'];
    const lines = data.scorecards.map(s => [
      s.rank, s.employee.employeeId, s.employee.name, s.employee.department, s.employee.designation,
      s.attendance.daysCounted, s.attendance.present, s.attendance.late, s.attendance.halfDay, s.attendance.absent, s.attendance.onLeave,
      s.attendance.score, s.skill.totalSkills, s.skill.categories.join(' | '), s.skill.score, s.overall, s.rating.label, s.rating.stars,
      s.remarks.join('; ')
    ]);
    const csv = [header, ...lines]
      .map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Performance_Report_${data.startDate}_to_${data.endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    if (!data) return;
    const s = data.summary;
    const rowsHtml = data.scorecards.map(c => `
      <tr>
        <td>${c.rank}</td><td>${c.employee.employeeId}</td><td>${c.employee.name}</td><td>${c.employee.department}</td>
        <td class="n">${c.attendance.score.toFixed(1)}</td><td class="n">${c.skill.score.toFixed(1)}</td>
        <td class="n"><b>${c.overall.toFixed(1)}</b></td><td>${'★'.repeat(c.rating.stars)}${'☆'.repeat(5 - c.rating.stars)} ${c.rating.label}</td>
        <td>${c.remarks.join('; ') || '-'}</td>
      </tr>`).join('');
    const deptHtml = data.departments.map(d => `
      <tr><td>${d.name}</td><td class="n">${d.headcount}</td><td class="n">${d.avgAttendance}</td><td class="n">${d.avgSkill}</td><td class="n"><b>${d.avgOverall}</b></td></tr>`).join('');
    const training = data.scorecards.filter(c => c.skill.score < 5).map(c => c.employee.name).join(', ') || 'None';
    const attAlert = data.scorecards.filter(c => c.attendance.daysCounted > 0 && c.attendance.score < 6).map(c => c.employee.name).join(', ') || 'None';
    const multi = data.scorecards.filter(c => c.skill.categories.length >= 2 && c.skill.score >= 8).map(c => c.employee.name).join(', ') || 'None';

    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>Employee Performance Report</title>
      <style>
        body{font-family:Arial,sans-serif;color:#222;margin:28px;font-size:12px}
        h1{font-size:20px;margin:0}h2{font-size:14px;margin:22px 0 8px;color:#92400e;border-bottom:2px solid #f59e0b;padding-bottom:4px}
        .muted{color:#666}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}
        th{background:#fef3c7}.n{text-align:right}.grid{display:flex;gap:10px;margin-top:12px}
        .tile{flex:1;border:1px solid #ddd;border-radius:8px;padding:10px}.tile b{font-size:18px;display:block}
        ul{margin:4px 0;padding-left:18px}li{margin:3px 0}
      </style></head><body>
      <h1>Employee Performance Report</h1>
      <div class="muted">Period: ${data.startDate} to ${data.endDate} &nbsp;|&nbsp; Weightage: Attendance ${data.weights.attendance}% / Skill ${data.weights.skill}% &nbsp;|&nbsp; Generated: ${new Date().toLocaleString()}</div>
      <div class="grid">
        <div class="tile">Employees<b>${s.totalEmployees}</b></div>
        <div class="tile">Avg Attendance<b>${s.avgAttendance}/10</b></div>
        <div class="tile">Avg Skill<b>${s.avgSkill}/10</b></div>
        <div class="tile">Avg Overall<b>${s.avgOverall}/10</b></div>
      </div>
      <h2>Planning Notes</h2>
      <ul>
        <li><b>Needs skill training:</b> ${training}</li>
        <li><b>Attendance alerts:</b> ${attAlert}</li>
        <li><b>Multi-skilled (can be moved across stations):</b> ${multi}</li>
      </ul>
      <h2>Department Summary</h2>
      <table><tr><th>Department</th><th class="n">Headcount</th><th class="n">Avg Attendance</th><th class="n">Avg Skill</th><th class="n">Avg Overall</th></tr>${deptHtml}</table>
      <h2>Employee Scorecard</h2>
      <table><tr><th>#</th><th>Emp ID</th><th>Name</th><th>Department</th><th class="n">Attendance /10</th><th class="n">Skill /10</th><th class="n">Overall /10</th><th>Rating</th><th>Remarks</th></tr>${rowsHtml}</table>
      <h2>Scoring Criteria</h2>
      <ul>
        <li><b>Attendance (/10):</b> Present = 1, Late = 0.75, Half-Day = 0.5, Absent = 0 per day. Approved leave is not counted. Score = points ÷ days × 10.</li>
        <li><b>Multi-Skill (/10):</b> Beginner 1, Intermediate 2, Expert 3 pts → up to 8 marks (9 pts = full). +1 mark per extra skill category (max +2).</li>
        <li><b>Overall:</b> Attendance × ${data.weights.attendance}% + Skill × ${data.weights.skill}%.</li>
        <li><b>Rating:</b> 9+ Outstanding ★★★★★ · 7.5+ Very Good ★★★★ · 6+ Good ★★★ · 4+ Needs Improvement ★★ · below 4 Poor ★</li>
      </ul>
      <script>window.onload=()=>window.print()</script>
      </body></html>`);
    w.document.close();
  };

  const s = data?.summary;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-stone-200/90 rounded-3xl p-6 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight flex items-center space-x-2">
            <Award className="w-6 h-6 text-amber-600" />
            <span>{isManager ? 'Employee Performance Score' : 'My Performance Score'}</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Marks out of 10 for attendance and multi-skill, combined into an overall rating · {range.label}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowCriteria(true)} className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#F8F5EE] hover:bg-[#EFEAE1] text-stone-700 rounded-xl border border-stone-200 text-xs font-semibold">
            <Info className="w-3.5 h-3.5" /><span>Scoring Criteria</span>
          </button>
          <button onClick={fetchData} className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#F8F5EE] hover:bg-[#EFEAE1] text-stone-700 rounded-xl border border-stone-200 text-xs font-semibold">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /><span>Refresh</span>
          </button>
          {isManager && (
            <>
              <button onClick={downloadCSV} disabled={!data} className="flex items-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-stone-50 text-stone-700 rounded-xl border border-stone-200 text-xs font-semibold disabled:opacity-50">
                <Download className="w-3.5 h-3.5" /><span>Excel (CSV)</span>
              </button>
              <button onClick={printReport} disabled={!data} className="flex items-center space-x-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-amber-500/15 disabled:opacity-50">
                <Printer className="w-3.5 h-3.5" /><span>Print / PDF Report</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-stone-200/90 rounded-3xl p-4 shadow-xs flex flex-col xl:flex-row xl:items-center gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F8F5EE] p-1.5 rounded-2xl border border-stone-200/80">
          <span className="text-[11px] font-bold text-stone-400 uppercase px-2">Period:</span>
          {[
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'lastMonth', label: 'Last Month' },
            { id: 'year', label: 'This Year' },
            { id: 'custom', label: 'Custom' }
          ].map(p => (
            <button key={p.id} onClick={() => setPreset(p.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${preset === p.id ? 'bg-white text-amber-700 border border-amber-200 shadow-xs' : 'text-stone-600 hover:text-stone-900'}`}>
              {p.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="border border-stone-200 rounded-xl px-2.5 py-1.5" />
            <span className="text-stone-400">to</span>
            <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="border border-stone-200 rounded-xl px-2.5 py-1.5" />
          </div>
        )}

        {isManager && (
          <>
            <div className="flex items-center gap-2 text-xs xl:ml-auto">
              <span className="font-semibold text-stone-500 whitespace-nowrap">Weightage:</span>
              <span className="text-amber-700 font-bold whitespace-nowrap">Attendance {attWeight}%</span>
              <input type="range" min="0" max="100" step="10" value={attWeight} onChange={e => setAttWeight(Number(e.target.value))} className="accent-amber-500 w-28" />
              <span className="text-blue-700 font-bold whitespace-nowrap">Skill {100 - attWeight}%</span>
            </div>
            <select value={department} onChange={e => setDepartment(e.target.value)} className="border border-stone-200 rounded-xl px-3 py-1.5 text-xs bg-white">
              <option value="">All Departments</option>
              {allDepartments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-4 text-sm flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4" /><span>{error}</span>
        </div>
      )}

      {loading && !data && <div className="text-center text-sm text-stone-500 py-16">Calculating scores…</div>}

      {data && !isManager && data.scorecards[0] && (
        <MyScorecard card={data.scorecards[0]} weights={data.weights} />
      )}

      {data && isManager && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            <SummaryTile icon={ClipboardList} label="Employees Scored" value={s.totalEmployees} />
            <SummaryTile icon={UserCheck} label="Avg Attendance" value={`${s.avgAttendance}/10`} tone="text-emerald-700" />
            <SummaryTile icon={Layers} label="Avg Skill" value={`${s.avgSkill}/10`} tone="text-blue-700" />
            <SummaryTile icon={Trophy} label="Avg Overall" value={`${s.avgOverall}/10`} tone="text-amber-700" />
            <SummaryTile icon={GraduationCap} label="Need Training" value={s.needTraining} sub="Skill score below 5" tone="text-orange-700" />
            <SummaryTile icon={AlertTriangle} label="Attendance Alerts" value={s.attendanceAlerts} sub="Attendance below 6" tone="text-rose-700" />
          </div>

          {/* Chart + rating distribution */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="xl:col-span-2 bg-white border border-stone-200/90 rounded-3xl p-5 shadow-xs flex flex-col">
              <h3 className="text-sm font-bold text-stone-800 mb-3">Score Comparison (top {chartData.length})</h3>
              <div className="flex-1 min-h-[18rem]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Attendance" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Skill" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Overall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-stone-200/90 rounded-3xl p-5 shadow-xs space-y-4">
              <div>
                <h3 className="text-sm font-bold text-stone-800 mb-3">Rating Distribution</h3>
                <div className="space-y-2">
                  {data.ratingDistribution.map(r => (
                    <div key={r.label} className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <Stars count={r.stars} size="w-3 h-3" />
                        <span className="text-stone-600">{r.label}</span>
                      </div>
                      <span className="font-bold text-stone-800">{r.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-stone-100 pt-4">
                <h3 className="text-sm font-bold text-stone-800 mb-2">Department Averages</h3>
                <div className="space-y-2">
                  {data.departments.map(d => (
                    <div key={d.name} className="text-xs">
                      <div className="flex justify-between text-stone-600 mb-1">
                        <span>{d.name} <span className="text-stone-400">({d.headcount})</span></span>
                      </div>
                      <ScoreBar value={d.avgOverall} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Scorecard table */}
          <div className="bg-white border border-stone-200/90 rounded-3xl shadow-xs overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-stone-100">
              <h3 className="text-sm font-bold text-stone-800">Employee Scorecard</h3>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, ID, designation"
                  className="pl-8 pr-3 py-1.5 border border-stone-200 rounded-xl text-xs w-60" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-4 py-3 text-left">#</th>
                    <th className="px-4 py-3 text-left">Employee</th>
                    <th className="px-4 py-3 text-left">Attendance /10</th>
                    <th className="px-4 py-3 text-left">Multi-Skill /10</th>
                    <th className="px-4 py-3 text-left">Overall /10</th>
                    <th className="px-4 py-3 text-left">Rating</th>
                    <th className="px-4 py-3 text-left">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {rows.map(c => {
                    const tone = scoreTone(c.overall);
                    return (
                      <tr key={c.employee._id} onClick={() => setDetail(c)} className="hover:bg-[#FCFAF6] cursor-pointer">
                        <td className="px-4 py-3 font-bold text-stone-400">{c.rank}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-stone-800">{c.employee.name}</div>
                          <div className="text-[11px] text-stone-400">{c.employee.employeeId} · {c.employee.department}</div>
                        </td>
                        <td className="px-4 py-3">
                          <ScoreBar value={c.attendance.score} />
                          <div className="text-[10px] text-stone-400 mt-0.5">
                            {c.attendance.daysCounted ? `${c.attendance.present}P · ${c.attendance.late}L · ${c.attendance.halfDay}H · ${c.attendance.absent}A` : 'No records'}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <ScoreBar value={c.skill.score} />
                          <div className="text-[10px] text-stone-400 mt-0.5">{c.skill.totalSkills} skills · {c.skill.categories.length} categories</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2.5 py-1 rounded-lg border text-sm font-black ${tone.bg} ${tone.text}`}>{c.overall.toFixed(1)}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Stars count={c.rating.stars} />
                          <div className={`text-[11px] font-semibold mt-0.5 ${tone.text}`}>{c.rating.label}</div>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-stone-500 max-w-[220px]">
                          {c.remarks.length ? c.remarks.join(' · ') : '—'}
                        </td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-10 text-center text-stone-400 text-sm">No employees found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Detail modal */}
      <Modal isOpen={!!detail} onClose={() => setDetail(null)} title={detail ? `Score Breakdown – ${detail.employee.name}` : ''}>
        {detail && <MyScorecard card={detail} weights={data.weights} compact />}
      </Modal>

      {/* Criteria modal */}
      <Modal isOpen={showCriteria} onClose={() => setShowCriteria(false)} title="Performance Scoring Criteria">
        <CriteriaPanel weights={data?.weights || { attendance: attWeight, skill: 100 - attWeight }} />
      </Modal>
    </div>
  );
};

// Breakdown card, used for employee self-view and the manager's detail popup
const MyScorecard = ({ card, weights, compact }) => {
  const tone = scoreTone(card.overall);
  const a = card.attendance;
  const k = card.skill;
  return (
    <div className="space-y-4">
      <div className={`border rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${tone.bg}`}>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Overall Score</div>
          <div className={`text-5xl font-black ${tone.text}`}>{card.overall.toFixed(1)}<span className="text-xl text-stone-400">/10</span></div>
          <div className="text-xs text-stone-500 mt-1">
            = {a.score.toFixed(1)} × {weights.attendance}% + {k.score.toFixed(1)} × {weights.skill}%
          </div>
        </div>
        <div className="text-left sm:text-right">
          <Stars count={card.rating.stars} size="w-6 h-6" />
          <div className={`text-lg font-black mt-1 ${tone.text}`}>{card.rating.label}</div>
          {!compact && card.employee && <div className="text-xs text-stone-500">{card.employee.designation} · {card.employee.department}</div>}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-4`}>
        <div className="bg-white border border-stone-200/90 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-stone-800 text-sm flex items-center space-x-2"><UserCheck className="w-4 h-4 text-emerald-600" /><span>Attendance</span></h4>
            <span className={`text-xl font-black ${scoreTone(a.score).text}`}>{a.score.toFixed(1)}/10</span>
          </div>
          <div className="grid grid-cols-5 gap-2 text-center text-xs">
            {[['Present', a.present, 'text-emerald-700'], ['Late', a.late, 'text-amber-700'], ['Half-Day', a.halfDay, 'text-blue-700'], ['Absent', a.absent, 'text-rose-700'], ['Leave', a.onLeave, 'text-stone-500']].map(([l, v, c]) => (
              <div key={l} className="bg-[#FAF7F2] rounded-xl py-2">
                <div className={`text-lg font-black ${c}`}>{v}</div>
                <div className="text-[10px] text-stone-500">{l}</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-stone-500">
            {a.daysCounted
              ? <>Points earned {a.pointsEarned} out of {a.daysCounted} working days → {a.pointsEarned} ÷ {a.daysCounted} × 10 = <b>{a.score.toFixed(1)}</b>. Approved leave is not counted.</>
              : 'No attendance records in this period.'}
          </p>
        </div>

        <div className="bg-white border border-stone-200/90 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-stone-800 text-sm flex items-center space-x-2"><Shuffle className="w-4 h-4 text-blue-600" /><span>Multi-Skill</span></h4>
            <span className={`text-xl font-black ${scoreTone(k.score).text}`}>{k.score.toFixed(1)}/10</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(card.employee.skills || []).map(sk => (
              <span key={sk.skillName} className={`text-[11px] px-2 py-1 rounded-lg border ${sk.proficiency === 'Expert' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : sk.proficiency === 'Intermediate' ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-stone-50 border-stone-200 text-stone-700'}`}>
                {sk.skillName} · {sk.proficiency}
              </span>
            ))}
            {k.totalSkills === 0 && <span className="text-xs text-stone-400">No skills recorded</span>}
          </div>
          <p className="text-[11px] text-stone-500">
            Proficiency {k.proficiencyPoints} pts → <b>{k.proficiencyMarks}</b>/8 marks, plus multi-skill bonus <b>+{k.bonus}</b> ({k.categories.length} {k.categories.length === 1 ? 'category' : 'categories'}: {k.categories.join(', ') || '—'}).
          </p>
        </div>
      </div>

      {card.remarks.length > 0 && (
        <div className="bg-[#F8F5EE] border border-stone-200 rounded-2xl p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">Remarks for planning</div>
          <ul className="text-xs text-stone-700 list-disc pl-4 space-y-0.5">
            {card.remarks.map(r => <li key={r}>{r}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
};

const CriteriaPanel = ({ weights }) => (
  <div className="space-y-5 text-sm">
    <section>
      <h4 className="font-bold text-stone-800 flex items-center space-x-2 mb-2"><UserCheck className="w-4 h-4 text-emerald-600" /><span>1. Attendance Score (out of 10)</span></h4>
      <table className="w-full text-xs border border-stone-200 rounded-xl overflow-hidden">
        <thead className="bg-[#FAF7F2]"><tr><th className="text-left px-3 py-2">Day status</th><th className="text-right px-3 py-2">Points</th></tr></thead>
        <tbody className="divide-y divide-stone-100">
          <tr><td className="px-3 py-1.5">Present</td><td className="text-right px-3">1</td></tr>
          <tr><td className="px-3 py-1.5">Late</td><td className="text-right px-3">0.75</td></tr>
          <tr><td className="px-3 py-1.5">Half-Day</td><td className="text-right px-3">0.5</td></tr>
          <tr><td className="px-3 py-1.5">Absent</td><td className="text-right px-3">0</td></tr>
          <tr><td className="px-3 py-1.5">Approved Leave</td><td className="text-right px-3">Not counted</td></tr>
        </tbody>
      </table>
      <p className="text-xs text-stone-500 mt-2">Attendance Score = Total points ÷ Working days × 10</p>
    </section>

    <section>
      <h4 className="font-bold text-stone-800 flex items-center space-x-2 mb-2"><Layers className="w-4 h-4 text-blue-600" /><span>2. Multi-Skill Score (out of 10)</span></h4>
      <ul className="text-xs text-stone-600 list-disc pl-5 space-y-1">
        <li><b>Proficiency marks (max 8):</b> Beginner = 1 pt, Intermediate = 2 pts, Expert = 3 pts. 9 points or more gives the full 8 marks.</li>
        <li><b>Multi-skill bonus (max 2):</b> +1 mark for every extra skill category beyond the first (e.g. Safety + Machinery + Quality = +2).</li>
      </ul>
      <p className="text-xs text-stone-500 mt-2">Example: CNC Operation (Expert) + Electrical Safety (Expert) = 6 pts → 5.3 marks + 1 bonus = 6.3/10</p>
    </section>

    <section>
      <h4 className="font-bold text-stone-800 flex items-center space-x-2 mb-2"><Trophy className="w-4 h-4 text-amber-600" /><span>3. Overall Score & Rating</span></h4>
      <p className="text-xs text-stone-600 mb-2">Overall = Attendance × {weights.attendance}% + Skill × {weights.skill}% (weightage can be changed with the slider)</p>
      <div className="space-y-1.5">
        {[[9, 'Outstanding', 5], [7.5, 'Very Good', 4], [6, 'Good', 3], [4, 'Needs Improvement', 2], [0, 'Poor', 1]].map(([min, label, stars]) => (
          <div key={label} className="flex items-center justify-between text-xs bg-[#FAF7F2] rounded-lg px-3 py-1.5">
            <span className="flex items-center space-x-2"><Stars count={stars} size="w-3 h-3" /><span>{label}</span></span>
            <span className="text-stone-500">{min === 0 ? 'below 4.0' : `${min.toFixed(1)} and above`}</span>
          </div>
        ))}
      </div>
    </section>
  </div>
);

export default PerformanceScore;
